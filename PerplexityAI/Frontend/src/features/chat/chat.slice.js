import { createSlice } from "@reduxjs/toolkit";

const timestamp = () => new Date().toISOString();

function createChatEntry({
    id,
    title = "New Chat",
    pinned = false,
    lastUpdated,
    messages = [],
    loaded = false,
    model = null,
}) {
    return {
        id,
        title,
        pinned,
        lastUpdated: lastUpdated ?? timestamp(),
        messages,
        loaded,
        model,
    };
}

function findMessage(state, chatId, messageId) {
    const chat = state.chats[chatId];
    if (!chat) return null;
    return chat.messages.find((message) => message.id === messageId) ?? null;
}

const STORAGE_KEY = "oi:selectedModelId";

const chatSlice = createSlice({
    name: "chat",
    initialState: {
        chats: {},
        currentChatId: null,
        isLoading: false,
        error: null,
        searchQuery: "",
        pagination: { page: 1, hasMore: false },
        streamingChatId: null,
        streamingMessageId: null,
        // Models state
        availableModels: [],
        defaultModelId: null,
        selectedModelId: null,
        modelsLoading: false,
        modelsError: null,
    },
    reducers: {
        /** Replaces the chat list while keeping already-loaded message threads. */
        setChats: (state, action) => {
            const list = Array.isArray(action.payload) ? action.payload : [];
            const next = {};

            for (const raw of list) {
                const id = String(raw.id ?? raw._id);
                if (!id) continue;
                const existing = state.chats[id];
                next[id] = createChatEntry({
                    id,
                    title: raw.title ?? existing?.title ?? "New Chat",
                    pinned: Boolean(raw.pinned),
                    lastUpdated: raw.updatedAt ?? raw.lastUpdated ?? existing?.lastUpdated,
                    messages: existing?.messages ?? [],
                    loaded: existing?.loaded ?? false,
                });
            }

            // Keep optimistic chats the server does not know about yet, plus the
            // conversation that is currently open (so search never blanks it out).
            for (const [id, chat] of Object.entries(state.chats)) {
                const isProtected =
                    id === state.currentChatId ||
                    id === state.streamingChatId ||
                    id.startsWith("temp-");
                if (!next[id] && isProtected) next[id] = chat;
            }

            state.chats = next;
        },
        /** Appends a page of chats (pagination / "load more"). */
        mergeChats: (state, action) => {
            const list = Array.isArray(action.payload) ? action.payload : [];
            for (const raw of list) {
                const id = String(raw.id ?? raw._id);
                if (!id || state.chats[id]) continue;
                state.chats[id] = createChatEntry({
                    id,
                    title: raw.title ?? "New Chat",
                    pinned: Boolean(raw.pinned),
                    lastUpdated: raw.updatedAt ?? raw.lastUpdated,
                });
            }
        },
        setPagination: (state, action) => {
            state.pagination = { ...state.pagination, ...action.payload };
        },
        setCurrentChatId: (state, action) => {
            state.currentChatId = action.payload;
        },
        setLoading: (state, action) => {
            state.isLoading = action.payload;
        },
        setError: (state, action) => {
            state.error = action.payload;
        },
        setSearchQuery: (state, action) => {
            state.searchQuery = action.payload;
        },
        createNewChat: (state, action) => {
            const { chatId, title } = action.payload;
            if (!chatId || state.chats[chatId]) return;
            state.chats[chatId] = createChatEntry({ id: chatId, title });
        },
        /** Swaps an optimistic chat id for the server id after the first stream. */
        remapChatId: (state, action) => {
            const { from, to, title } = action.payload;
            if (!from || !to) return;

            const chat = state.chats[from];
            if (chat && from !== to) {
                delete state.chats[from];
                state.chats[to] = { ...chat, id: to, title: title ?? chat.title };
            } else if (chat && title) {
                chat.title = title;
            }

            if (state.currentChatId === from) state.currentChatId = to;
            if (state.streamingChatId === from) state.streamingChatId = to;
        },
        renameChat: (state, action) => {
            const { chatId, title } = action.payload;
            const chat = state.chats[chatId];
            if (chat) chat.title = title;
        },
        togglePinChat: (state, action) => {
            const { chatId, pinned } = action.payload;
            const chat = state.chats[chatId];
            if (chat) chat.pinned = Boolean(pinned);
        },
        deleteChat: (state, action) => {
            const chatId = action.payload;
            delete state.chats[chatId];
            if (state.currentChatId === chatId) state.currentChatId = null;
            if (state.streamingChatId === chatId) {
                state.streamingChatId = null;
                state.streamingMessageId = null;
            }
        },
        touchChat: (state, action) => {
            const chat = state.chats[action.payload];
            if (chat) chat.lastUpdated = timestamp();
        },
        /** Replaces a chat's messages (from the API) and marks it loaded. */
        setMessages: (state, action) => {
            const { chatId, messages } = action.payload;
            const chat = state.chats[chatId];
            if (!chat) return;
            chat.messages = messages;
            chat.loaded = true;
        },
        /** Sets the available models list from the API. */
        setAvailableModels: (state, action) => {
            const { models, defaultModelId } = action.payload;
            state.availableModels = models;
            state.modelsLoading = false;
            state.modelsError = null;

            // Never lock onto a model whose provider key is missing.
            const firstAvailableId = models.find((m) => m.available)?.id ?? null;
            const resolvedDefaultId =
                models.find((m) => m.id === defaultModelId && m.available)?.id ?? firstAvailableId;

            state.defaultModelId = resolvedDefaultId ?? defaultModelId;

            // Validate current selection against fetched models
            if (state.selectedModelId) {
                const isValid = models.some((m) => m.id === state.selectedModelId && m.available);
                if (!isValid) {
                    state.selectedModelId = state.defaultModelId;
                }
            } else {
                state.selectedModelId = state.defaultModelId;
            }
        },
        /** Sets the selected model ID and persists to localStorage. */
        setSelectedModelId: (state, action) => {
            const modelId = action.payload;
            const model = state.availableModels.find((m) => m.id === modelId);
            if (model && model.available) {
                state.selectedModelId = modelId;
                try {
                    localStorage.setItem(STORAGE_KEY, modelId);
                } catch {
                    // Ignore localStorage errors
                }
            }
        },
        setModelsLoading: (state, action) => {
            state.modelsLoading = action.payload;
        },
        setModelsError: (state, action) => {
            state.modelsError = action.payload;
            state.modelsLoading = false;
        },
        addNewMessage: (state, action) => {
            const { chatId, id, role, content, createdAt } = action.payload;
            const chat = state.chats[chatId];
            if (!chat) return;
            chat.messages.push({
                id: id ?? `msg-${chat.messages.length}`,
                role,
                content,
                sources: [],
                followups: [],
                createdAt: createdAt ?? timestamp(),
            });
        },
        addStreamingMessage: (state, action) => {
            const { chatId, id, role = "ai", content = "" } = action.payload;
            const chat = state.chats[chatId];
            if (!chat) return;
            chat.messages.push({
                id,
                role,
                content,
                sources: [],
                followups: [],
                streaming: true,
                createdAt: timestamp(),
            });
            state.streamingChatId = chatId;
            state.streamingMessageId = id;
        },
        appendStreamChunk: (state, action) => {
            const { chatId, messageId, chunk } = action.payload;
            const message = findMessage(state, chatId, messageId);
            if (message) message.content += chunk;
        },
        finalizeStreamingMessage: (state, action) => {
            const { chatId, messageId, sources, followups, model } = action.payload;
            const message = findMessage(state, chatId, messageId);
            if (message) {
                message.streaming = false;
                if (sources) message.sources = sources;
                if (followups) message.followups = followups;
                if (model) message.model = model;
            }
            if (state.streamingMessageId === messageId) {
                state.streamingMessageId = null;
                state.streamingChatId = null;
            }
        },
        updateMessage: (state, action) => {
            const { chatId, messageId, patch } = action.payload;
            const message = findMessage(state, chatId, messageId);
            if (message) Object.assign(message, patch);
        },
        removeMessage: (state, action) => {
            const { chatId, messageId } = action.payload;
            const chat = state.chats[chatId];
            if (!chat) return;
            chat.messages = chat.messages.filter((message) => message.id !== messageId);
            if (state.streamingMessageId === messageId) {
                state.streamingMessageId = null;
                state.streamingChatId = null;
            }
        },
    },
});

export const {
    setChats,
    mergeChats,
    setPagination,
    setCurrentChatId,
    setLoading,
    setError,
    setSearchQuery,
    createNewChat,
    remapChatId,
    renameChat,
    togglePinChat,
    deleteChat,
    touchChat,
    setMessages,
    addNewMessage,
    addStreamingMessage,
    appendStreamChunk,
    finalizeStreamingMessage,
    updateMessage,
    removeMessage,
    setAvailableModels,
    setSelectedModelId,
    setModelsLoading,
    setModelsError,
} = chatSlice.actions;

export default chatSlice.reducer;
