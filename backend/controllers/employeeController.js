
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

// Generate a unique employee ID
const generateEmployeeId = () => {
  const year = new Date().getFullYear();
  const random = crypto.randomBytes(3).toString("hex").toUpperCase();

  return `EMP-${year}-${random}`;
};

// Create a new employee
const createEmployee = async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      department,
      designation
    } = req.body;

    if (
      typeof fullName !== "string" || !fullName.trim() ||
      typeof email !== "string" || !email.trim() ||
      typeof department !== "string" || !department.trim() ||
      typeof designation !== "string" || !designation.trim()
    ) {
      return res.status(400).json({
        message: "Name, email, department and designation are required."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists."
      });
    }

    const temporaryPassword = crypto.randomBytes(9).toString("base64url");
    const hashedPassword = await bcrypt.hash(temporaryPassword, 12);

    const employee = await User.create({
      employeeId: generateEmployeeId(),
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: typeof phone === "string" ? phone.trim() : "",
      department: department.trim(),
      designation: designation.trim(),
      role: "employee",
      mustChangePassword: true,
      isActive: true
    });

    return res.status(201).json({
      message: "Employee account created successfully.",
      employee: {
        id: employee._id,
        employeeId: employee.employeeId,
        fullName: employee.fullName,
        email: employee.email,
        phone: employee.phone,
        department: employee.department,
        designation: employee.designation,
        role: employee.role,
        isActive: employee.isActive
      },
      temporaryPassword
    });

  } catch (error) {
    console.error("Create employee error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Employee ID or email already exists."
      });
    }

    return res.status(500).json({
      message: "Failed to create employee."
    });
  }
};

// Get and search employees
const getEmployees = async (req, res) => {
  try {
    const { search } = req.query;

    const filter = { role: "employee" };

    if (typeof search === "string" && search.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { fullName: searchRegex },
        { email: searchRegex },
        { employeeId: searchRegex },
        { department: searchRegex }
      ];
    }

    const employees = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: employees.length,
      employees
    });

  } catch (error) {
    console.error("Get employees error:", error.message);

    return res.status(500).json({
      message: "Failed to retrieve employees."
    });
  }
};

// Update employee details
const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      fullName,
      email,
      phone,
      department,
      designation
    } = req.body;

    const employee = await User.findOne({
      _id: id,
      role: "employee"
    });

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found."
      });
    }

    if (email !== undefined) {
      if (typeof email !== "string" || !email.trim()) {
        return res.status(400).json({
          message: "A valid email is required."
        });
      }

      const normalizedEmail = email.trim().toLowerCase();

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: employee._id }
      });

      if (existingUser) {
        return res.status(409).json({
          message: "Email is already registered."
        });
      }

      employee.email = normalizedEmail;
    }

    const fields = {
      fullName,
      phone,
      department,
      designation
    };

    for (const [field, value] of Object.entries(fields)) {
      if (value !== undefined) {
        if (
          typeof value !== "string" ||
          (field !== "phone" && !value.trim())
        ) {
          return res.status(400).json({
            message: `${field} must be a valid string.`
          });
        }

        employee[field] = value.trim();
      }
    }

    await employee.save();

    return res.status(200).json({
      message: "Employee updated successfully.",
      employee: {
        id: employee._id,
        employeeId: employee.employeeId,
        fullName: employee.fullName,
        email: employee.email,
        phone: employee.phone,
        department: employee.department,
        designation: employee.designation,
        isActive: employee.isActive
      }
    });

  } catch (error) {
    console.error("Update employee error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email is already registered."
      });
    }

    return res.status(500).json({
      message: "Failed to update employee."
    });
  }
};

// Deactivate employee account
const deactivateEmployee = async (req, res) => {
  try {
    const employee = await User.findOne({
      _id: req.params.id,
      role: "employee"
    });

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found."
      });
    }

    if (!employee.isActive) {
      return res.status(400).json({
        message: "Employee is already deactivated."
      });
    }

    employee.isActive = false;
    await employee.save();

    return res.status(200).json({
      message: "Employee account deactivated successfully."
    });

  } catch (error) {
    console.error("Deactivate employee error:", error.message);

    return res.status(500).json({
      message: "Failed to deactivate employee."
    });
  }
};

// Export all controller functions
module.exports = {
  createEmployee,
  getEmployees,
  updateEmployee,
  deactivateEmployee
};
