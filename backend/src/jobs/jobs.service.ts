import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { QueryTypes } from 'sequelize';
import { Job } from './entities/job.entity';
import { CreateJobDto } from './dto/create-job.dto';
import { EmbeddingsService } from '../embeddings/embeddings.service';

export interface JobMatch {
  id: number;
  title: string;
  description: string;
  requiredSkills: string[];
  similarity: number;
}

@Injectable()
export class JobsService {
  constructor(
    @InjectModel(Job) private readonly jobModel: typeof Job,
    private readonly embeddingsService: EmbeddingsService,
  ) {}

  async create(dto: CreateJobDto): Promise<Job> {
    const embedding = await this.embeddingsService.embed(
      `${dto.title}\n${dto.description}\nSkills: ${dto.requiredSkills.join(', ')}`,
    );
    const job = await this.jobModel.create({ ...dto } as any);
    await this.setEmbedding(job.id, embedding);
    return job.reload();
  }

  async findAll(): Promise<Job[]> {
    return this.jobModel.findAll({ order: [['createdAt', 'DESC']] });
  }

  async findOne(id: number): Promise<Job> {
    const job = await this.jobModel.findByPk(id);
    if (!job) throw new NotFoundException(`Job ${id} not found`);
    return job;
  }

  async close(id: number): Promise<Job> {
    const job = await this.findOne(id);
    job.isOpen = false;
    await job.save();
    return job;
  }

  // pgvector's <=> (cosine distance) operator isn't exposed through
  // Sequelize's query builder, so this drops to a raw query. This is the
  // method the agent's `searchJobs` tool calls.
  async findMatchingJobs(embedding: number[], limit = 5): Promise<JobMatch[]> {
    const vectorLiteral = `[${embedding.join(',')}]`;
    return this.jobModel?.sequelize?.query<JobMatch>(
      `SELECT id, title, description, "requiredSkills",
              1 - (embedding <=> :embedding) AS similarity
       FROM jobs
       WHERE "isOpen" = true AND embedding IS NOT NULL
       ORDER BY embedding <=> :embedding
       LIMIT :limit`,
      {
        replacements: { embedding: vectorLiteral, limit },
        type: QueryTypes.SELECT,
      },
    ) as  Promise<JobMatch[]>;
  }

  private async setEmbedding(
    jobId: number,
    embedding: number[],
  ): Promise<void> {
    const vectorLiteral = `[${embedding.join(',')}]`;
    await this.jobModel?.sequelize?.query(
      `UPDATE jobs SET embedding = :embedding WHERE id = :id`,
      { replacements: { embedding: vectorLiteral, id: jobId } },
    );
  }
}
