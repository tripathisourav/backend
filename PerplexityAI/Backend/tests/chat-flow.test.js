import test from "node:test";
import assert from "node:assert/strict";

import chatModel from "../src/models/chat.model.js";
import messageModel from "../src/models/message.model.js";
import userModel from "../src/models/user.model.js";
import { deleteChat, getMessages } from "../src/controllers/chat.controllers.js";
import { resend } from "../src/controllers/auth.controllers.js";
import { streamAnswer } from "../src/services/ai/chat.service.js";
import { createSseWriter, formatSse } from "../src/utils/sse.js";

function createRes() {
    return {
        code: 200,
        payload: null,
        headersSent: false,
        writableEnded: true,
        status(code) {
            this.code = code;
            return this;
        },
        json(payload) {
            this.payload = payload;
            return this;
        },
        cookie() { },
        clearCookie() { },
        redirect() { },
    };
}

async function runHandler(handler, req) {
    const res = createRes();
    let nextError = null;
    handler(req, res, (error) => {
        nextError = error;
    });
    await new Promise((resolve) => setImmediate(resolve));
    return { res, nextError };
}

test("getMessages scopes the chat lookup to the authenticated user", async () => {
    const original = chatModel.findOne;
    let capturedFilter = null;

    chatModel.findOne = async (filter) => {
        capturedFilter = filter;
        return null;
    };

    try {
        const { nextError } = await runHandler(getMessages, {
            params: { chatId: "chat-1" },
            query: {},
            user: { userId: "user-1" },
        });

        assert.deepEqual(capturedFilter, { _id: "chat-1", user: "user-1" });
        assert.equal(nextError?.statusCode, 404);
    } finally {
        chatModel.findOne = original;
    }
});

test("deleteChat uses req.user.userId and clears messages only when the chat existed", async () => {
    const originalDelete = chatModel.findOneAndDelete;
    const originalDeleteMany = messageModel.deleteMany;

    let capturedFilter = null;
    let deletedMessagesFor = null;

    chatModel.findOneAndDelete = async (filter) => {
        capturedFilter = filter;
        return { _id: "chat-1" };
    };
    messageModel.deleteMany = async (filter) => {
        deletedMessagesFor = filter.chat;
        return { deletedCount: 2 };
    };

    try {
        await runHandler(deleteChat, {
            params: { chatId: "chat-1" },
            user: { userId: "user-1" },
        });

        assert.deepEqual(capturedFilter, { _id: "chat-1", user: "user-1" });
        assert.equal(deletedMessagesFor, "chat-1");
    } finally {
        chatModel.findOneAndDelete = originalDelete;
        messageModel.deleteMany = originalDeleteMany;
    }
});

test("deleteChat does not touch messages when the chat is missing", async () => {
    const originalDelete = chatModel.findOneAndDelete;
    const originalDeleteMany = messageModel.deleteMany;

    let deleteManyCalled = false;

    chatModel.findOneAndDelete = async () => null;
    messageModel.deleteMany = async () => {
        deleteManyCalled = true;
        return {};
    };

    try {
        const { nextError } = await runHandler(deleteChat, {
            params: { chatId: "missing" },
            user: { userId: "user-1" },
        });

        assert.equal(deleteManyCalled, false);
        assert.equal(nextError?.statusCode, 404);
    } finally {
        chatModel.findOneAndDelete = originalDelete;
        messageModel.deleteMany = originalDeleteMany;
    }
});

test("resend normalizes the email before querying", async () => {
    const original = userModel.findOne;
    let capturedFilter = null;

    userModel.findOne = async (filter) => {
        capturedFilter = filter;
        return null;
    };

    try {
        const { nextError } = await runHandler(resend, {
            body: { email: "  USER@Example.com  " },
        });

        assert.equal(capturedFilter.email, "user@example.com");
        assert.equal(nextError?.statusCode, 400);
    } finally {
        userModel.findOne = original;
    }
});

test("streamAnswer emits token events and collects sources", async () => {
    const events = [];
    const longContent = "x".repeat(400);

    const streamer = async function* () {
        yield { chunk: { getType: () => "ai", content: "Hello" } };
        yield { chunk: { getType: () => "ai", content: " world" } };
        yield {
            chunk: {
                getType: () => "tool",
                content: JSON.stringify({
                    query: "oi",
                    results: [
                        {
                            title: "Oi source",
                            url: "https://example.com/page",
                            content: longContent,
                            score: 0.9,
                        },
                    ],
                }),
            },
        };
    };

    const result = await streamAnswer({
        messages: [{ role: "user", content: "hi" }],
        emit: (event, data) => events.push([event, data]),
        streamer,
    });

    const tokens = events.filter(([event]) => event === "token").map(([, data]) => data.content);

    assert.deepEqual(tokens, ["Hello", " world"]);
    assert.equal(result.text, "Hello world");
    assert.equal(result.sources.length, 1);
    assert.equal(result.sources[0].snippet.length, 300);
    assert.match(result.sources[0].favicon, /example\.com/);
});

test("streamAnswer emits a tool event when the agent calls a tool", async () => {
    const events = [];

    const streamer = async function* () {
        yield {
            chunk: {
                getType: () => "ai",
                content: "",
                tool_calls: [{ id: "call-1", name: "searchInternet", args: { query: "latest ai news" } }],
            },
        };
        yield { chunk: { getType: () => "ai", content: "Answer" } };
    };

    await streamAnswer({
        messages: [{ role: "user", content: "news?" }],
        emit: (event, data) => events.push([event, data]),
        streamer,
    });

    assert.deepEqual(events[0], ["tool", { name: "searchInternet", query: "latest ai news" }]);
});

test("streamAnswer answers current-date questions from the server clock", async () => {
    const date = new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
    }).format(new Date());
    const events = [];

    const result = await streamAnswer({
        messages: [{ role: "user", content: "What is today's date?" }],
        emit: (event, data) => events.push([event, data]),
        streamer: async function* () {
            throw new Error("The model should not be called for a date lookup.");
        },
    });

    assert.equal(result.text, `Today is ${date}.`);
    assert.deepEqual(events, [["token", { content: `Today is ${date}.` }]]);
});

test("streamAnswer forwards its abort signal to the model streamer", async () => {
    const controller = new AbortController();
    controller.abort(new Error("timed out"));
    let receivedSignal = null;

    await assert.rejects(
        streamAnswer({
            messages: [{ role: "user", content: "Explain this topic." }],
            signal: controller.signal,
            streamer: async function* (messages, signal) {
                receivedSignal = signal;
                yield { chunk: { getType: () => "ai", content: "Partial answer" } };
            },
        }),
        /timed out/
    );
    assert.equal(receivedSignal, controller.signal);
});

test("formatSse produces valid event-stream frames", () => {
    assert.equal(formatSse("token", { content: "hi" }), 'event: token\ndata: {"content":"hi"}\n\n');
});

test("SSE writer flushes each frame when response compression is enabled", () => {
    let written = "";
    let flushCount = 0;
    const emit = createSseWriter({
        writableEnded: false,
        write(frame) {
            written += frame;
        },
        flush() {
            flushCount += 1;
        },
    });

    emit("token", { content: "hello" });

    assert.equal(written, 'event: token\ndata: {"content":"hello"}\n\n');
    assert.equal(flushCount, 1);
});

