import { Injectable } from '@nestjs/common';
import { embed } from 'ai';
import { openai } from '@ai-sdk/openai';

// Single place that talks to the embedding model. Both JobsService and
// CandidatesService call this so the vector representation stays consistent
// (same model, same dimensions) across whatever gets compared later.
@Injectable()
export class EmbeddingsService {
  private readonly model = openai.embedding('text-embedding-3-small'); // 1536 dims

  async embed(text: string): Promise<number[]> {
    const { embedding } = await embed({ model: this.model, value: text });
    return embedding;
  }
}