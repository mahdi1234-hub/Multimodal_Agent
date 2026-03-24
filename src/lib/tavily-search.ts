import { tavily } from "@tavily/core";

export async function searchWithTavily(query: string): Promise<string> {
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey) {
    throw new Error("TAVILY_API_KEY is not set");
  }

  const client = tavily({ apiKey });

  const response = await client.search(query, {
    maxResults: 5,
    searchDepth: "advanced",
  });

  if (!response.results || response.results.length === 0) {
    return "No search results found.";
  }

  const formattedResults = response.results
    .map((result, index) => {
      const content = result.content
        ? result.content.substring(0, 1500)
        : "No content available";
      return `### Result ${index + 1}: ${result.title || "Untitled"}\n**URL:** ${result.url}\n\n${content}`;
    })
    .join("\n\n---\n\n");

  return formattedResults;
}
