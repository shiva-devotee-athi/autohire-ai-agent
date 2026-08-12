import { axiosInstance } from '@/lib/axios/axios-instance';
import type { Job } from '@/types/job';

export interface CreateJobPayload {
  title: string;
  description: string;
  requiredSkills: string[];
}

export const jobApi = {
  list: async (): Promise<Job[]> => {
    const response = await axiosInstance.get<Job[]>('/jobs');

    return response.data;
  },

  create: async (
    data: CreateJobPayload,
  ): Promise<Job> => {
    const response = await axiosInstance.post<Job>(
      '/jobs',
      data,
    );

    return response.data;
  },

  close: async (id: number): Promise<Job> => {
    const response = await axiosInstance.patch<Job>(
      `/jobs/${id}/close`,
    );

    return response.data;
  },
};