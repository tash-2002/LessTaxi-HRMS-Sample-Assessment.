
const express = require("express");
const router = express.Router();

const {
  createEmployee,
  getEmployees,
  updateEmployee,
  deactivateEmployee
} = require("../controllers/employeeController");

const {
  protect,
  authorize,
  requirePasswordChanged
} = require("../middleware/authMiddleware");

// All employee management routes require admin authentication
router.use(protect, authorize("admin"), requirePasswordChanged);

// Create employee
router.post("/", createEmployee);

// Get and search employees
router.get("/", getEmployees);

// Update employee
router.put("/:id", updateEmployee);

// Deactivate employee
router.patch("/:id/deactivate", deactivateEmployee);

module.exports = router;
