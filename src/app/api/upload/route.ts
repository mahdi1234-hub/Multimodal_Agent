import { NextRequest, NextResponse } from "next/server";
import { embedDocument } from "@/lib/rag";
import { v4 as uuidv4 } from "uuid";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const supportedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/msword",
      "text/plain",
      "text/markdown",
    ];

    const ext = file.name.toLowerCase().split(".").pop();
    const isSupported =
      supportedTypes.includes(file.type) ||
      ["pdf", "docx", "doc", "txt", "md"].includes(ext || "");

    if (!isSupported) {
      return NextResponse.json(
        { error: `Unsupported file type: ${file.type || ext}` },
        { status: 400 }
      );
    }

    const fileId = uuidv4();
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const result = await embedDocument(buffer, file.name, fileId);

    return NextResponse.json({
      fileId,
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
      chunksCount: result.chunksCount,
      message: `File "${file.name}" processed successfully. ${result.chunksCount} chunks embedded.`,
    });
  } catch (error: unknown) {
    console.error("Upload API error:", error);
    const errorMessage = error instanceof Error ? error.message : "An error occurred";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
