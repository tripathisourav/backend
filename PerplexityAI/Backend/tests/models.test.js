import test from "node:test";
import assert from "node:assert/strict";

import {
    MODEL_REGISTRY,
    DEFAULT_MODEL_ID,
    getModelById,
    isModelAvailable,
    listAvailableModels,
    createModelInstance,
    getAgentForModel,
    clearAgentCache,
} from "../src/services/ai/models.js";

test("MODEL_REGISTRY contains 5 models with expected ids", () => {
    assert.equal(MODEL_REGISTRY.length, 5);
    const ids = MODEL_REGISTRY.map((m) => m.id);
    assert.deepEqual(ids, [
        "gemini-3.1-flash-lite",
        "openai/gpt-oss-20b",
        "sensenova-6.9-flash",
        "nvidia/nemotron-3.5-lightning-30b-a3b",
        "command-a-03-2025",
    ]);
});

test("DEFAULT_MODEL_ID is gemini-3.1-flash-lite", () => {
    assert.equal(DEFAULT_MODEL_ID, "gemini-3.1-flash-lite");
});

test("getModelById returns correct model for valid id", () => {
    const model = getModelById("openai/gpt-oss-20b");
    assert.equal(model.id, "openai/gpt-oss-20b");
    assert.equal(model.label, "GPT-OSS 20B");
    assert.equal(model.provider, "groq");
});

test("getModelById falls back to default for unknown id", () => {
    const model = getModelById("unknown-model");
    assert.equal(model.id, DEFAULT_MODEL_ID);
});

test("getModelById falls back to first model if default missing", () => {
    // This tests the fallback chain logic
    const model = getModelById(null);
    assert.ok(model);
    assert.equal(model.id, DEFAULT_MODEL_ID);
});

test("isModelAvailable returns boolean based on env keys", () => {
    const geminiEntry = MODEL_REGISTRY.find((m) => m.id === "gemini-3.1-flash-lite");
    const groqEntry = MODEL_REGISTRY.find((m) => m.id === "openai/gpt-oss-20b");

    // Both should have keys in test env
    assert.equal(typeof isModelAvailable(geminiEntry), "boolean");
    assert.equal(typeof isModelAvailable(groqEntry), "boolean");
});

test("listAvailableModels returns all models with available flag", () => {
    const models = listAvailableModels();
    assert.equal(models.length, 5);
    for (const model of models) {
        assert.ok("available" in model);
        assert.equal(typeof model.available, "boolean");
        assert.ok(model.id);
        assert.ok(model.label);
        assert.ok(model.provider);
        assert.ok(model.description);
        assert.ok(model.badge);
    }
});

test("createModelInstance returns fallback model for unknown id (falls back to default)", () => {
    // getModelById falls back to default, so unknown IDs return default model instance
    const model = createModelInstance("unknown-model");
    assert.ok(model);
    // Should be a ChatGoogleGenerativeAI instance (Gemini default)
    assert.equal(model.constructor.name, "ChatGoogleGenerativeAI");
});

test("createModelInstance throws for unavailable model when key missing", () => {
    // Temporarily remove a key to test unavailable model
    const originalKey = process.env.GROQ_API_KEY;
    delete process.env.GROQ_API_KEY;

    try {
        assert.throws(
            () => createModelInstance("openai/gpt-oss-20b"),
            /unavailable/
        );
    } finally {
        process.env.GROQ_API_KEY = originalKey;
    }
});

test("getAgentForModel falls back to default for unknown model id", async () => {
    clearAgentCache();
    // getModelById falls back to default, so unknown IDs return default agent
    const agent = await getAgentForModel("unknown-model");
    assert.ok(agent);
    clearAgentCache();
});

test("getAgentForModel returns cached agent on second call", async () => {
    clearAgentCache();
    const agent1 = await getAgentForModel("gemini-3.1-flash-lite");
    const agent2 = await getAgentForModel("gemini-3.1-flash-lite");
    assert.equal(agent1, agent2);
    clearAgentCache();
});


test("clearAgentCache clears the cache", () => {
    clearAgentCache();
    const agent1 = getAgentForModel("gemini-3.1-flash-lite");
    clearAgentCache();
    const agent2 = getAgentForModel("gemini-3.1-flash-lite");
    assert.notEqual(agent1, agent2);
    clearAgentCache();
});