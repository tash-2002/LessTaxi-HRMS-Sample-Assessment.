const Attendance = require("../models/Attendance");
const User = require("../models/User");

// Get monthly attendance report for one employee
const getMonthlyReport = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const { month, year } = req.query;

    if (!month || !year) {
      return res.status(400).json({
        message: "Month and year are required."
      });
    }

    const selectedMonth = Number(month);
    const selectedYear = Number(year);

    if (
      !Number.isInteger(selectedMonth) ||
      selectedMonth < 1 ||
      selectedMonth > 12 ||
      !Number.isInteger(selectedYear) ||
      selectedYear < 2000 ||
      selectedYear > 2100
    ) {
      return res.status(400).json({
        message: "Invalid month or year."
      });
    }

    if (!/^[0-9a-fA-F]{24}$/.test(employeeId)) {
      return res.status(400).json({
        message: "Invalid employee ID."
      });
    }

    const employee = await User.findOne({
      _id: employeeId,
      role: "employee"
    }).select("-password");

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found."
      });
    }

    // Sri Lankan local month boundaries (UTC+5:30)
    const offset = 5.5 * 60 * 60 * 1000;

    const startDate = new Date(
      Date.UTC(selectedYear, selectedMonth - 1, 1) - offset
    );

    const endDate = new Date(
      Date.UTC(selectedYear, selectedMonth, 1) - offset
    );

    const attendance = await Attendance.find({
      employee: employeeId,
      checkIn: {
        $gte: startDate,
        $lt: endDate
      }
    }).sort({ checkIn: 1 });

    const dailyReports = {};

    attendance.forEach((session) => {
      const localDate = new Date(
        session.checkIn.getTime() + offset
      );

      const date = localDate.toISOString().split("T")[0];

      if (!dailyReports[date]) {
        dailyReports[date] = {
          date,
          sessions: [],
          totalHours: 0
        };
      }

      dailyReports[date].sessions.push({
        checkIn: session.checkIn,
        checkOut: session.checkOut,
        duration: session.duration
      });

      dailyReports[date].totalHours += session.duration;
    });

    const dailyAttendance = Object.values(dailyReports).map((day) => ({
      ...day,
      totalHours: Math.round(day.totalHours * 100) / 100
    }));

    const monthlyTotal = dailyAttendance.reduce(
      (total, day) => total + day.totalHours,
      0
    );

    return res.status(200).json({
      employee: {
        employeeId: employee.employeeId,
        fullName: employee.fullName,
        email: employee.email,
        department: employee.department,
        designation: employee.designation
      },
      month: selectedMonth,
      year: selectedYear,
      dailyAttendance,
      monthlyTotalHours: Math.round(monthlyTotal * 100) / 100
    });

  } catch (error) {
    console.error("Monthly report error:", error.message);

    return res.status(500).json({
      message: "Failed to generate monthly attendance report."
    });
  }
};

module.exports = { getMonthlyReport };