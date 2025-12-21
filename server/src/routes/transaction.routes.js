const express = require("express");
const path = require("path");
const router = express.Router();

const auth = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const upload = require("../middlewares/uploadExcel");

const {
  createTransactionSchema,
  updateTransactionSchema,
  queryTransactionSchema,
} = require("../validations/transaction.schema");

const {
  createTransaction,
  listTransactions,
  updateTransaction,
  deleteTransaction,
  importTransactions,
} = require("../controllers/transaction.controller");

/**
 * Áp dụng xác thực cho toàn bộ route giao dịch
 */
router.use(auth);

/**
 * ================================
 * TẢI FILE EXCEL MẪU IMPORT
 * GET /transactions/template
 * ================================
 */
router.get("/template", (req, res) => {
  try {
    const filePath = path.join(
      __dirname,
      "../../public/templates/mau_import_giao_dich.xlsx"
    );

    return res.download(
      filePath,
      "mau_import_giao_dich.xlsx"
    );
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: "Không thể tải file Excel mẫu",
    });
  }
});

/**
 * ================================
 * IMPORT GIAO DỊCH TỪ EXCEL
 * POST /transactions/import
 * ================================
 */
router.post(
  "/import",
  upload.single("file"),
  importTransactions
);

/**
 * ================================
 * TẠO GIAO DỊCH
 * POST /transactions
 * ================================
 */
router.post(
  "/",
  validate(createTransactionSchema),
  createTransaction
);

/**
 * ================================
 * LẤY DANH SÁCH GIAO DỊCH
 * GET /transactions
 * ================================
 */
router.get(
  "/",
  validate(queryTransactionSchema, "query"),
  listTransactions
);

/**
 * ================================
 * CẬP NHẬT GIAO DỊCH
 * PATCH /transactions/:id
 * ================================
 */
router.patch(
  "/:id",
  validate(updateTransactionSchema),
  updateTransaction
);

/**
 * ================================
 * XOÁ GIAO DỊCH
 * DELETE /transactions/:id
 * ================================
 */
router.delete(
  "/:id",
  deleteTransaction
);

module.exports = router;
