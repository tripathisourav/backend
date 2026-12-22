import { tool, createAgent } from "langchain";
import { geminiModel } from "./models.js";
import { searchInternetTool } from "./tools/internet.tool.js";

export const agent = createAgent({
    model: geminiModel,
    tools: [searchInternetTool],
});

export default agent;
export { tool };
