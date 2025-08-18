const express = require("express");
const router = express.Router();

const auth = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const {
  createBudgetSchema,
  updateBudgetSchema,
  queryBudgetSchema,
} = require("../validations/budget.schema");

const {
  createBudget,
  listBudgets,
  getBudgetById,
  updateBudget,
  deleteBudget,
} = require("../controllers/budget.controller");

router.use(auth);

router.get("/", validate(queryBudgetSchema, "query"), listBudgets);

router.post("/", validate(createBudgetSchema), createBudget);

router.get("/:id", getBudgetById);

router.patch("/:id", validate(updateBudgetSchema), updateBudget);

router.delete("/:id", deleteBudget);

module.exports = router;
