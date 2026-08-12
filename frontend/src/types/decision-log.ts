export interface DecisionLog {
  id: number;
  candidateId: number;
  toolName: string;
  input: Record<string, any>;
  output: Record<string, any> | null;
  stepNumber: number;
  createdAt: string;
}