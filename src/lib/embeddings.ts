import { getPineconeClient } from "./pinecone";

export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  const pc = getPineconeClient();
  const result = await pc.inference.embed({
    model: "multilingual-e5-large",
    inputs: texts,
    parameters: {
      inputType: "passage",
      truncate: "END",
    },
  });
  return result.data.map((item) => {
    const embedding = item as { values?: number[] };
    return embedding.values ?? [];
  });
}

export async function generateQueryEmbedding(query: string): Promise<number[]> {
  const pc = getPineconeClient();
  const result = await pc.inference.embed({
    model: "multilingual-e5-large",
    inputs: [query],
    parameters: {
      inputType: "query",
      truncate: "END",
    },
  });
  const embedding = result.data[0] as { values?: number[] };
  return embedding.values ?? [];
}
