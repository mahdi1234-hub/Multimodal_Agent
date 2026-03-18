interface FirecrawlSearchResult {
  title: string;
  url: string;
  markdown?: string;
  description?: string;
}

interface FirecrawlResponse {
  success: boolean;
  data: FirecrawlSearchResult[];
}

export async function searchWithFirecrawl(query: string): Promise<string> {
  const apiKey = process.env.FIRECRAWL_API_KEY;
  if (!apiKey) {
    throw new Error("FIRECRAWL_API_KEY is not set");
  }

  const response = await fetch("https://api.firecrawl.dev/v1/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      query,
      limit: 5,
      scrapeOptions: {
        formats: ["markdown"],
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Firecrawl API error: ${response.status} - ${errorText}`);
  }

  const data: FirecrawlResponse = await response.json();

  if (!data.success || !data.data || data.data.length === 0) {
    return "No search results found.";
  }

  const formattedResults = data.data
    .map((result, index) => {
      const content = result.markdown
        ? result.markdown.substring(0, 1500)
        : result.description || "No content available";
      return `### Result ${index + 1}: ${result.title || "Untitled"}\n**URL:** ${result.url}\n\n${content}`;
    })
    .join("\n\n---\n\n");

  return formattedResults;
}
