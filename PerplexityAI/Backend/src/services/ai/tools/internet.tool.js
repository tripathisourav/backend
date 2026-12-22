import { tool } from "langchain";
import * as z from "zod";
import { tavily } from "@tavily/core";

let client = null;

function getClient() {
    if (!client) {
        client = tavily({ apiKey: process.env.TAVILY_API_KEY });
    }
    return client;
}

/**
 * Search the web and return structured results.
 * @returns {Promise<{ query: string, results: { title: string, url: string, content: string, score: number }[] }>}
 */
export async function searchWeb(query) {
    const response = await getClient().search(query, {
        maxResults: 5,
        searchDepth: "basic",
        timeout: 12,
    });

    const results = (response?.results ?? []).map((result) => ({
        title: result.title ?? "",
        url: result.url ?? "",
        content: result.content ?? "",
        score: typeof result.score === "number" ? result.score : 0,
    }));

    return { query, results };
}

/** Tool implementation — returns a serializable string for the LLM. */
export async function searchOnInternet({ query }) {
    const data = await searchWeb(query);
    return JSON.stringify(data);
}

export const searchInternetTool = tool(searchOnInternet, {
    name: "searchInternet",
    description:
        "Search the live internet. Use it for news, prices, releases, or any information that may have changed recently.",
    schema: z.object({
        query: z.string().describe("The search query to look up on the internet."),
    }),
});

export default searchInternetTool;
