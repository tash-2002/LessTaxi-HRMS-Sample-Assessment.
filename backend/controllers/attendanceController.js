
const Attendance = require("../models/Attendance");

// Employee check-in
const checkIn = async (req, res) => {
  try {
    // Check whether employee already has an open session
    const openSession = await Attendance.findOne({
      employee: req.user._id,
      checkOut: null
    });

    if (openSession) {
      return res.status(400).json({
        message: "You are already checked in. Please check out first."
      });
    }

    // Use server time
    const attendance = await Attendance.create({
      employee: req.user._id,
      checkIn: new Date()
    });

    return res.status(201).json({
      message: "Check-in successful.",
      attendance
    });

  } catch (error) {
    console.error("Check-in error:", error.message);

    return res.status(500).json({
      message: "Failed to check in."
    });
  }
};

// Employee check-out
const checkOut = async (req, res) => {
  try {
    const openSession = await Attendance.findOne({
      employee: req.user._id,
      checkOut: null
    }).sort({ checkIn: -1 });

    if (!openSession) {
      return res.status(400).json({
        message: "No active check-in session found."
      });
    }

    const checkOutTime = new Date();

    // Calculate working hours
    const duration =
      (checkOutTime.getTime() - openSession.checkIn.getTime()) /
      (1000 * 60 * 60);

    openSession.checkOut = checkOutTime;
    openSession.duration = Math.round(duration * 100) / 100;

    await openSession.save();

    return res.status(200).json({
      message: "Check-out successful.",
      attendance: openSession
    });

  } catch (error) {
    console.error("Check-out error:", error.message);

    return res.status(500).json({
      message: "Failed to check out."
    });
  }
};

// Get today's attendance
const getTodayAttendance = async (req, res) => {
  try {
    const now = new Date();

    // Sri Lankan local day boundaries (UTC+05:30)
    const offset = 5.5 * 60 * 60 * 1000;

    const localDate = new Date(now.getTime() + offset);
    const startOfDay = new Date(
      Date.UTC(
        localDate.getUTCFullYear(),
        localDate.getUTCMonth(),
        localDate.getUTCDate()
      ) - offset
    );

    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);

    const attendance = await Attendance.find({
      employee: req.user._id,
      checkIn: { $gte: startOfDay, $lt: endOfDay }
    }).sort({ checkIn: -1 });

    const totalHours = attendance.reduce(
      (total, session) => total + session.duration,
      0
    );

    return res.status(200).json({
      date: localDate.toISOString().split("T")[0],
      sessions: attendance,
      totalHours: Math.round(totalHours * 100) / 100
    });

  } catch (error) {
    console.error("Today's attendance error:", error.message);

    return res.status(500).json({
      message: "Failed to retrieve today's attendance."
    });
  }
};

// Get attendance history
const getAttendanceHistory = async (req, res) => {
  try {
    const attendance = await Attendance.find({
      employee: req.user._id
    }).sort({ checkIn: -1 });

    return res.status(200).json({
      count: attendance.length,
      attendance
    });

  } catch (error) {
    console.error("Attendance history error:", error.message);

    return res.status(500).json({
      message: "Failed to retrieve attendance history."
    });
  }
};

module.exports = {
  checkIn,
  checkOut,
  getTodayAttendance,
  getAttendanceHistory
};
