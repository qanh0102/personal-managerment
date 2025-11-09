const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const {
  createRecurringSchema,
  updateRecurringSchema,
} = require("../validations/recurring.schema");
const {
  createRecurring,
  listRecurring,
  getRecurringById,
  updateRecurring,
  deleteRecurring,
} = require("../controllers/recurring.controller");

router.use(auth);

router.post("/", validate(createRecurringSchema), createRecurring);
router.get("/", listRecurring);
router.get("/:id", getRecurringById);
router.patch("/:id", validate(updateRecurringSchema), updateRecurring);
router.delete("/:id", deleteRecurring);

module.exports = router;
