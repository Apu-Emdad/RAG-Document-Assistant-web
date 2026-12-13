/** Shape of every API response, success or error. */
export interface Result<T = unknown> {
  status: number;
  message: string;
  data: T;
  error?: string;
  context?: string;
}

/** One piece of a document, as the search and ask routes return it. */
export interface Chunk {
  content: string;
  source: string;
}
