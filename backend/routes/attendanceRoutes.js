
const express = require("express");
const router = express.Router();

const {
  checkIn,
  checkOut,
  getTodayAttendance,
  getAttendanceHistory
} = require("../controllers/attendanceController");

const {
  protect,
  authorize,
  requirePasswordChanged
} = require("../middleware/authMiddleware");

// All attendance routes require an authenticated employee
router.use(
  protect,
  authorize("employee"),
  requirePasswordChanged
);

// Check-in
router.post("/check-in", checkIn);

// Check-out
router.post("/check-out", checkOut);

// Today's attendance
router.get("/today", getTodayAttendance);

// Attendance history
router.get("/history", getAttendanceHistory);

module.exports = router;
