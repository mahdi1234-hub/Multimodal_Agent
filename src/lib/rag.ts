import { getPineconeIndex } from "./pinecone";
import { generateEmbeddings, generateQueryEmbedding } from "./embeddings";
import { extractText, splitTextIntoChunks } from "./document-processor";

export async function embedDocument(
  buffer: Buffer,
  fileName: string,
  fileId: string
): Promise<{ chunksCount: number }> {
  const text = await extractText(buffer, fileName);
  const chunks = await splitTextIntoChunks(text);
  const embeddings = await generateEmbeddings(chunks);
  const index = getPineconeIndex();

  const vectors = chunks.map((chunk, i) => ({
    id: `${fileId}-chunk-${i}`,
    values: embeddings[i],
    metadata: {
      text: chunk,
      fileName,
      fileId,
      chunkIndex: i,
    },
  }));

  const batchSize = 100;
  for (let i = 0; i < vectors.length; i += batchSize) {
    const batch = vectors.slice(i, i + batchSize);
    await index.upsert({ records: batch });
  }

  return { chunksCount: chunks.length };
}

export async function queryDocuments(
  query: string,
  topK = 5,
  fileId?: string
): Promise<string[]> {
  const queryEmbedding = await generateQueryEmbedding(query);
  const index = getPineconeIndex();
  const filter = fileId ? { fileId: { $eq: fileId } } : undefined;

  const results = await index.query({
    vector: queryEmbedding,
    topK,
    includeMetadata: true,
    filter,
  });

  return (
    results.matches
      ?.filter((match) => match.metadata && (match.score ?? 0) > 0.3)
      .map((match) => {
        const meta = match.metadata as Record<string, string>;
        return `[Source: ${meta.fileName}]\n${meta.text}`;
      }) ?? []
  );
}

export async function generateRAGResponse(
  query: string,
  fileId?: string
): Promise<{ context: string; sources: string[] }> {
  const relevantChunks = await queryDocuments(query, 5, fileId);
  const context =
    relevantChunks.length > 0
      ? relevantChunks.join("\n\n---\n\n")
      : "No relevant documents found.";
  return { context, sources: relevantChunks };
}
