// client/src/lib/api.ts
import axios from "axios";

/**
 * Axios instance dùng chung cho toàn bộ client.
 * - withCredentials: true => gửi/nhận cookie (session token)
 * - baseURL: lấy từ env, fallback localhost khi chưa cấu hình
 */
const api = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    "http://localhost:4000/api/v1",
  withCredentials: true,
});

/**
 * Log request nhẹ để debug đường dẫn + query.
 * Không bắt buộc; có thể tắt nếu ồn.
 */
if (typeof window !== "undefined") {
  api.interceptors.request.use((cfg) => {
    try {
      const url = new URL(
        (cfg.baseURL || "") + (cfg.url || ""),
        location.href
      );
      // eslint-disable-next-line no-console
      console.log(
        "[API]",
        (cfg.method || "GET").toUpperCase(),
        url.pathname + url.search
      );
    } catch {
      // eslint-disable-next-line no-console
      console.log(
        "[API]",
        (cfg.method || "GET").toUpperCase(),
        cfg.url,
        cfg.params || cfg.data
      );
    }
    return cfg;
  });

  /**
   * ❗ Không tự redirect khi 401 để tránh bị đá về /login ngay,
   * giúp bạn xem rõ lỗi trong DevTools (Network).
   *
   * Nếu muốn chỉ redirect khi /auth/me báo 401:
   *   if (status === 401 && (config?.url || "").includes("/auth/me")) {
   *     window.location.replace("/login");
   *   }
   */
  api.interceptors.response.use(
    (res) => res,
    (err) => {
      const status = err?.response?.status;
      const url = err?.config?.url;
      // eslint-disable-next-line no-console
      console.error("[API-ERR]", status, url, err?.response?.data || err?.message);

      // ❌ KHÔNG redirect ở đây — chỉ ném lỗi ra ngoài
      // if (status === 401) window.location.replace("/login");

      return Promise.reject(err);
    }
  );
}

export default api;
