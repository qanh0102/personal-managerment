const xlsx = require("xlsx");
const dayjs = require("dayjs");

/**
 * Đọc và chuẩn hóa file Excel giao dịch
 *
 * Cột bắt buộc (TIẾNG VIỆT):
 * - Ngày        (DD/MM/YYYY hoặc Excel Date)
 * - Loại        (Thu | thu | THU | Chi | chi | CHI)
 * - Danh mục
 * - Số tiền
 * - Ghi chú     (không bắt buộc)
 *
 * Chỉ validate + parse, KHÔNG ghi DB
 */
exports.parseTransactionExcel = (filePath) => {
  const workbook = xlsx.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];

  const rawRows = xlsx.utils.sheet_to_json(sheet, { defval: "" });

  const rows = [];
  const errors = [];

  rawRows.forEach((row, index) => {
    const rowIndex = index + 2; // Dòng thật trong Excel (bỏ header)

    try {
      const dateRaw = row["Ngày"];
      const typeRaw = row["Loại"];
      const categoryNameRaw = row["Danh mục"];
      const amountRaw = row["Số tiền"];
      const noteRaw = row["Ghi chú"];

      // 1. Kiểm tra dữ liệu bắt buộc
      if (!dateRaw || !typeRaw || !categoryNameRaw || !amountRaw) {
        throw new Error("Thiếu dữ liệu bắt buộc");
      }

      // 2. Parse ngày (Excel có thể là number hoặc string)
      let date;

      if (typeof dateRaw === "number") {
        // Excel serial date (1900-based)
        date = dayjs(new Date(Math.round((dateRaw - 25569) * 86400 * 1000)));
      } else {
        // Chuỗi DD/MM/YYYY
        date = dayjs(String(dateRaw).trim(), "DD/MM/YYYY", true);
      }

      if (!date.isValid()) {
        throw new Error(
          'Ngày không hợp lệ, phải đúng định dạng DD/MM/YYYY (vd: 05/09/2025)'
        );
      }

      // 3. Chuẩn hóa loại giao dịch (không phân biệt hoa thường)
      const typeText = String(typeRaw).trim().toLowerCase();
      let type;
      if (typeText === "thu") type = "income";
      else if (typeText === "chi") type = "expense";
      else {
        throw new Error('Loại giao dịch phải là "Thu" hoặc "Chi"');
      }

      // 4. Parse số tiền
      const amount = Number(amountRaw);
      if (isNaN(amount) || amount <= 0) {
        throw new Error("Số tiền không hợp lệ");
      }

      // 5. Chuẩn hóa danh mục
      const categoryName = String(categoryNameRaw).trim();
      if (!categoryName) {
        throw new Error("Danh mục không hợp lệ");
      }

      rows.push({
        rowIndex,           // để báo lỗi frontend
        date: date.toDate(),
        type,               // income | expense
        categoryName,
        amount,
        note: String(noteRaw || "").trim(),
      });
    } catch (err) {
      errors.push({
        rowIndex,
        message: err.message,
      });
    }
  });

  return {
    rows,
    errors,
  };
};
