import { Router } from "express";
import { listAvailableModels, DEFAULT_MODEL_ID } from "../services/ai/models.js";

const modelsRouter = Router();

/** GET /api/models — public endpoint, no auth required */
modelsRouter.get("/", (req, res) => {
  const models = listAvailableModels();
  res.status(200).json({
    success: true,
    models,
    defaultModelId: DEFAULT_MODEL_ID,
  });
});

export default modelsRouter;