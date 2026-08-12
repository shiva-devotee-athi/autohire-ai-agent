import { axiosInstance } from '@/lib/axios/axios-instance';
import { Candidate } from '@/types/candidate';

export const agentApi = {
  reprocessCandidate: async (id: number): Promise<Candidate> => {
    const response = await axiosInstance.post(
      `/agent/candidates/${id}/process`,
    );

    return response.data;
  },

  approveCandidate: async (id: number): Promise<void> => {
    await axiosInstance.post(
      `/agent/candidates/${id}/approve`,
    );
  },

  rejectCandidate: async (
    id: number,
    reason?: string,
  ): Promise<void> => {
    await axiosInstance.post(
      `/agent/candidates/${id}/reject`,
      {
        reason,
      },
    );
  },
};