import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getModels } from "../../../lib/api";
import {
    setAvailableModels,
    setSelectedModelId,
    setModelsLoading,
    setModelsError,
} from "../chat.slice";

const STORAGE_KEY = "oi:selectedModelId";

/**
 * Manages model selection state: fetches available models, reads/writes
 * localStorage, and provides a selectModel function.
 */
export function useModels() {
    const dispatch = useDispatch();
    const models = useSelector((state) => state.chat.availableModels);
    const selectedModelId = useSelector((state) => state.chat.selectedModelId);
    const defaultModelId = useSelector((state) => state.chat.defaultModelId);
    const loading = useSelector((state) => state.chat.modelsLoading);
    const error = useSelector((state) => state.chat.modelsError);

    // Fetch models on mount if not already loaded
    useEffect(() => {
        if (models.length === 0 && !loading) {
            dispatch(setModelsLoading(true));
            getModels()
                .then((response) => {
                    if (response?.success && response.models) {
                        dispatch(setAvailableModels({ models: response.models, defaultModelId: response.defaultModelId }));
                    } else {
                        dispatch(setModelsError("Invalid models response"));
                    }
                })
                .catch((err) => {
                    dispatch(setModelsError(err?.message || "Failed to load models"));
                });
        }
    }, [dispatch, models.length, loading]);

    // Initialize selectedModelId from localStorage on first load
    useEffect(() => {
        if (models.length > 0 && selectedModelId === null) {
            // Fall back to an actually usable model, never to a missing-key one.
            const firstAvailableId = models.find((m) => m.available)?.id ?? null;
            const fallbackId =
                models.find((m) => m.id === defaultModelId && m.available)?.id ??
                firstAvailableId ??
                defaultModelId;

            try {
                const stored = localStorage.getItem(STORAGE_KEY);
                if (stored) {
                    const model = models.find((m) => m.id === stored && m.available);
                    if (model) {
                        dispatch(setSelectedModelId(stored));
                    } else {
                        dispatch(setSelectedModelId(fallbackId));
                    }
                } else {
                    dispatch(setSelectedModelId(fallbackId));
                }
            } catch {
                dispatch(setSelectedModelId(fallbackId));
            }
        }
    }, [dispatch, models, selectedModelId, defaultModelId]);

    const selectedModel = models.find((m) => m.id === selectedModelId) || models.find((m) => m.id === defaultModelId) || models[0];

    const selectModel = useCallback(
        (modelId) => {
            const model = models.find((m) => m.id === modelId);
            if (model && model.available) {
                dispatch(setSelectedModelId(modelId));
            }
        },
        [dispatch, models]
    );

    return {
        models,
        selectedModel,
        selectedModelId,
        defaultModelId,
        selectModel,
        loading,
        error,
    };
}

export default useModels;