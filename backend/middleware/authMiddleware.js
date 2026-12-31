
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Verify the JWT token
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Not authorized. Please log in."
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");

    if (!user || !user.isActive) {
      return res.status(401).json({
        message: "Account not found or deactivated."
      });
    }

    req.user = user;
    next();

  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token."
    });
  }
};

// Check user role
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Access denied. Insufficient permissions."
      });
    }

    next();
  };
};

// Block access until temporary password is changed
const requirePasswordChanged = (req, res, next) => {
  if (req.user.mustChangePassword) {
    return res.status(403).json({
      message: "Please change your temporary password first.",
      mustChangePassword: true
    });
  }

  next();
};

module.exports = {
  protect,
  authorize,
  requirePasswordChanged
};
