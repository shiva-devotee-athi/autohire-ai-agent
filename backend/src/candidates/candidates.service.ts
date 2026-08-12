import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Candidate, CandidateStatus } from './entities/candidate.entity';
import { DecisionLog } from '../agent/entities/decision.entity';
import { CreateCandidateDto } from './dto/create-candidate.dto';
import { EmbeddingsService } from '../embeddings/embeddings.service';

@Injectable()
export class CandidatesService {
  constructor(
    @InjectModel(Candidate) private readonly candidateModel: typeof Candidate,
    private readonly embeddingsService: EmbeddingsService,
  ) {}

  async create(dto: CreateCandidateDto): Promise<Candidate> {
    const embedding = await this.embeddingsService.embed(dto.resumeText);
    const candidate = await this.candidateModel.create({
      ...dto,
      status: CandidateStatus.PENDING,
    } as any);
    await this.setEmbedding(candidate.id, embedding);
    return candidate.reload();
  }

  async findAll(): Promise<Candidate[]> {
    return this.candidateModel.findAll({ order: [['createdAt', 'DESC']] });
  }

  async findOne(id: number): Promise<Candidate> {
    const candidate = await this.candidateModel.findByPk(id, {
      include: [{ model: DecisionLog, order: [['stepNumber', 'ASC']] } as any],
    });
    if (!candidate) throw new NotFoundException(`Candidate ${id} not found`);
    return candidate;
  }

  async getDecisionLog(candidateId: number): Promise<DecisionLog[]> {
    await this.findOne(candidateId);
    return DecisionLog.findAll({
      where: { candidateId },
      order: [['stepNumber', 'ASC']],
    });
  }

  async updateStatus(
    id: number,
    status: CandidateStatus,
    extra: Partial<
      Pick<
        Candidate,
        'reviewReason' | 'matchedJobId' | 'fitScore' | 'draftedEmail'
      >
    > = {},
  ): Promise<Candidate> {
    const candidate = await this.findOne(id);
    candidate.status = status;
    Object.assign(candidate, extra);
    await candidate.save();
    return candidate;
  }


  async updateFields(
    id: number,
    fields: Partial<
      Pick<
        Candidate,
        'reviewReason' | 'matchedJobId' | 'fitScore' | 'draftedEmail'
      >
    >,
  ): Promise<Candidate> {
    const candidate = await this.findOne(id);
    Object.assign(candidate, fields);
    await candidate.save();
    return candidate;
  }

  async getEmbedding(id: number): Promise<number[]> {
    const [row] = await this.candidateModel.sequelize?.query<{
      embedding: string;
    }>(`SELECT embedding::text FROM candidates WHERE id = :id`, {
      replacements: { id },
      type: 'SELECT' as any,
    }) ?? [];

    if (!row) return [];
    // pgvector returns "[0.1,0.2,...]" as text; parse back into a number[].
    return JSON.parse((row as any).embedding);
  }

  private async setEmbedding(
    candidateId: number,
    embedding: number[],
  ): Promise<void> {
    const vectorLiteral = `[${embedding.join(',')}]`;
    await this.candidateModel.sequelize?.query(
      `UPDATE candidates SET embedding = :embedding WHERE id = :id`,
      { replacements: { embedding: vectorLiteral, id: candidateId } },
    );
  }
}
