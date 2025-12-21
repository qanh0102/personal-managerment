const express = require("express");
const router = express.Router();

const auth = require("../middlewares/auth");
const {
  createDebt,
  listDebts,
  deleteDebt,
} = require("../controllers/debt.controller");

// Áp dụng auth
router.use(auth);

/**
 * ================================
 * TẠO KHOẢN VAY / TRẢ GÓP
 * POST /debts
 * ================================
 */
router.post("/", createDebt);

/**
 * ================================
 * LẤY DANH SÁCH KHOẢN VAY
 * GET /debts
 * ================================
 */
router.get("/", listDebts);

/**
 * ================================
 * XOÁ KHOẢN VAY
 * DELETE /debts/:id
 * ================================
 */
router.delete("/:id", deleteDebt);

module.exports = router;
