import { IsOptional, IsString } from 'class-validator';

export class RejectCandidateDto {
  @IsOptional()
  @IsString()
  reason?: string;
}