import axios from "axios";
import { url } from "../Url.js";

const api = axios.create({
    baseURL: url,
    withCredentials: true,
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        await axios.post(
          `${url}/refresh`,
          {},
          { withCredentials: true }
        );

        return api(originalRequest);
        window.location.hash = "/";
      } catch (e) {
        window.location.href = "/login";
        return Promise.reject(e);
      }
    }

    return Promise.reject(error);
  }
);

export default api;