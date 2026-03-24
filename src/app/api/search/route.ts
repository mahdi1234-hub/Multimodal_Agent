import { NextRequest, NextResponse } from "next/server";
import { searchWithFirecrawl } from "@/lib/firecrawl-search";
import { searchWithTavily } from "@/lib/tavily-search";

export async function POST(request: NextRequest) {
  try {
    const { query, provider } = await request.json();

    if (!query) {
      return NextResponse.json({ error: "Query is required" }, { status: 400 });
    }

    const searchProvider = provider || process.env.SEARCH_PROVIDER || "firecrawl";
    const results = searchProvider === "tavily"
      ? await searchWithTavily(query)
      : await searchWithFirecrawl(query);

    return NextResponse.json({
      results,
      query,
    });
  } catch (error: unknown) {
    console.error("Search API error:", error);
    const errorMessage = error instanceof Error ? error.message : "An error occurred";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
