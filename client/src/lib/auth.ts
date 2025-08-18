import api from "./api";

export interface ApiResponse<T> { data: T; message?: string }
export interface UserMe { _id: string; name: string; email: string }

export async function login(email: string, password: string): Promise<ApiResponse<{ ok: boolean }>> {
  // Server sẽ set cookie httpOnly "token" nếu đăng nhập thành công
  const res = await api.post("/auth/login", { email, password });
  return res.data;
}

export async function me(): Promise<ApiResponse<UserMe>> {
  const res = await api.get("/auth/me");
  return res.data;
}

export async function logout(): Promise<ApiResponse<{ ok: boolean }>> {
  const res = await api.post("/auth/logout");
  return res.data;
}

export async function register(payload: { name: string; email: string; password: string }): Promise<ApiResponse<{ ok: boolean }>> {
  const res = await api.post("/auth/register", payload);
  return res.data;
}
