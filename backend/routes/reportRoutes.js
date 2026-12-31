const express = require("express");
const router = express.Router();

const { getMonthlyReport } = require("../controllers/reportController");

const {
  protect,
  authorize,
  requirePasswordChanged
} = require("../middleware/authMiddleware");

// Admin-only report access
router.use(protect, authorize("admin"), requirePasswordChanged);

router.get("/:employeeId/monthly", getMonthlyReport);

module.exports = router;