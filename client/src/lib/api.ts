import axios from "axios";

const api = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    "http://localhost:4000/api/v1",
  withCredentials: true,
});

if (typeof window !== "undefined") {
  api.interceptors.request.use((cfg) => {
    try {
      const url = new URL(
        (cfg.baseURL || "") + (cfg.url || ""),
        location.href
      );
      console.log(
        "[API]",
        (cfg.method || "GET").toUpperCase(),
        url.pathname + url.search
      );
    } catch {
      console.log(
        "[API]",
        (cfg.method || "GET").toUpperCase(),
        cfg.url,
        cfg.params || cfg.data
      );
    }
    return cfg;
  });
  api.interceptors.response.use(
    (res) => res,
    (err) => {
      const status = err?.response?.status;
      const url = err?.config?.url;
      console.error("[API-ERR]", status, url, err?.response?.data || err?.message);
      return Promise.reject(err);
    }
  );
}

export default api;
