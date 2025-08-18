// src/lib/categories.ts
import api from "./api";

/**
 * Loại danh mục: thu (income) | chi (expense)
 */
export type CategoryKind = "income" | "expense";

/**
 * Mô tả Category trả từ server.
 * Lưu ý: một số API có thể dùng field "kind" thay vì "type",
 * nên giữ cả 2 để tương thích ngược.
 */
export interface Category {
  _id: string;
  name: string;
  type?: CategoryKind;  // có thể xuất hiện
  kind?: CategoryKind;  // một số API dùng field này
  icon?: string;
}

/**
 * Lấy ra kind/type của danh mục, ưu tiên "type" rồi đến "kind".
 */
export function getKind(c?: Category | null): CategoryKind | undefined {
  if (!c) return undefined;
  return (c.type as CategoryKind) ?? (c.kind as CategoryKind) ?? undefined;
}

/**
 * Tham số query cho listCategories. Thêm page/limit để phục vụ phân trang.
 */
export interface CategoryQuery {
  type?: CategoryKind;   // lọc theo loại (income/expense)
  page?: number;         // tuỳ API server có hỗ trợ hay không
  limit?: number;        // tuỳ API server có hỗ trợ hay không
}

/**
 * Lấy danh sách categories.
 * - Ưu tiên query bằng "type"
 * - Nếu server trả 400/404 (khác schema), fallback dùng "kind"
 * - Hỗ trợ truyền page/limit (nếu server có hỗ trợ)
 */
export async function listCategories(params?: CategoryQuery): Promise<Category[]> {
  const q1: Record<string, any> = {};
  if (params?.type) q1.type = params.type;
  if (params?.page != null) q1.page = params.page;
  if (params?.limit != null) q1.limit = params.limit;

  try {
    const res = await api.get<{ data: Category[] }>("/categories", { params: q1 });
    return res.data.data;
  } catch (e: any) {
    const status = e?.response?.status;

    // Fallback: thử lại với "kind" thay vì "type"
    if (status === 404 || status === 400) {
      const q2: Record<string, any> = {};
      if (params?.type) q2.kind = params.type;
      if (params?.page != null) q2.page = params.page;
      if (params?.limit != null) q2.limit = params.limit;

      const res2 = await api.get<{ data: Category[] }>("/categories", { params: q2 });
      return res2.data.data;
    }
    throw e;
  }
}

/**
 * Tạo category mới (mặc định gửi "type", nếu lỗi schema thì fallback gửi "kind").
 */
export async function createCategory(payload: { name: string; type: CategoryKind }) {
  try {
    const res = await api.post<{ data: Category }>("/categories", {
      name: payload.name,
      type: payload.type,
    });
    return res.data.data;
  } catch (e: any) {
    const status = e?.response?.status;
    if (status === 404 || status === 400) {
      const res2 = await api.post<{ data: Category }>("/categories", {
        name: payload.name,
        kind: payload.type,
      });
      return res2.data.data;
    }
    throw e;
  }
}

/**
 * Cập nhật category: chuẩn hoá để server nào dùng "kind" cũng nhận được.
 */
export async function updateCategory(
  id: string,
  payload: { name?: string; type?: CategoryKind }
) {
  const body: any = { ...payload };
  if (payload.type) body.kind = payload.type; // thêm kind để tương thích
  const res = await api.patch<{ data: Category }>(`/categories/${id}`, body);
  return res.data.data;
}

/**
 * Xoá category theo id.
 */
export async function deleteCategory(id: string) {
  const res = await api.delete<{ data: { ok: boolean } }>(`/categories/${id}`);
  return res.data.data;
}
