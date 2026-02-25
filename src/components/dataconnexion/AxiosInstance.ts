import axios from "axios";
import Cookies from "js-cookie";

const axiosInstance = axios.create({
  baseURL: "http://151.80.234.242:8088",
  headers: {
    "Content-Type": "application/json",
  },
});

// INTERCEPTOR RESPONSE
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Si erreur 401 (token expiré)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = Cookies.get("refreshToken");

        if (!refreshToken) {
          return Promise.reject(error);
        }

        // Appel refresh token
        const res = await axios.post(
          "http://151.80.234.242:8088/api/token/refresh/",
          {
            refresh: refreshToken,
          },
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        const newAccessToken = res.data.access;

        // Sauvegarder nouveau token
        Cookies.set("accessToken", newAccessToken);

        // Modifier header original
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        // Rejouer requête initiale
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;