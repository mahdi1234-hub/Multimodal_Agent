import { NextRequest, NextResponse } from "next/server";
import { searchWithFirecrawl } from "@/lib/firecrawl-search";

export async function POST(request: NextRequest) {
  try {
    const { query } = await request.json();

    if (!query) {
      return NextResponse.json({ error: "Query is required" }, { status: 400 });
    }

    const results = await searchWithFirecrawl(query);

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
