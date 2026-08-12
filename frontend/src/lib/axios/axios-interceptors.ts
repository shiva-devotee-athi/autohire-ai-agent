import { axiosInstance } from './axios-instance';

axiosInstance.interceptors.request.use(
  (config) => {
    // Add authentication token here later
    //
    // const token = cookistore.getItem('accessToken');
    //
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    if (error.response) {
      switch (error.response.status) {
        case 401:
          // Handle unauthorized
          // logout / refresh token
          break;

        case 403:
          // Handle forbidden
          break;

        case 500:
          // Handle server error
          break;
      }
    }

    return Promise.reject(error);
  },
);