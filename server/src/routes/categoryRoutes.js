const express = require("express");
const authenticateToken = require("../middleware/authMiddleware");
const requireConfiguredAdmin = require("../middleware/requireConfiguredAdmin");
const { createCategory, listCategories } = require("../controllers/categoryController");

const router = express.Router();

router.get("/", listCategories);
router.post(
  "/",
  authenticateToken,
  requireConfiguredAdmin,
  createCategory
);

module.exports = router;
