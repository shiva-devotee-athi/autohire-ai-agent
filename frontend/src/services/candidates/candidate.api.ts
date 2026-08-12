import { axiosInstance } from "@/lib/axios/axios-instance";
import type { Candidate } from "@/types/candidate";
import type { DecisionLog } from "@/types/decision-log";

export interface SubmitCandidatePayload {
  name: string;
  email: string;
  resumeText: string;
}

export const candidateApi = {
  list: async (): Promise<Candidate[]> => {
    const response = await axiosInstance.get<Candidate[]>("/candidates");

    return response.data;
  },

  getById: async (id: number): Promise<Candidate> => {
    const response = await axiosInstance.get<Candidate>(`/candidates/${id}`);

    return response.data;
  },

  getDecisionLog: async (id: number): Promise<DecisionLog[]> => {
    const response = await axiosInstance.get<DecisionLog[]>(
      `/candidates/${id}/decision-log`,
    );

    return response.data;
  },

  submit: async (data: SubmitCandidatePayload): Promise<Candidate> => {
    const response = await axiosInstance.post<Candidate>("/candidates", data);

    return response.data;
  },
};
