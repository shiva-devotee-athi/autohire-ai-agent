export interface Job {
  id: number;
  title: string;
  description: string;
  requiredSkills: string[];
  isOpen: boolean;
  createdAt: string;
}