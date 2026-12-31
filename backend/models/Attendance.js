
const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    checkIn: {
      type: Date,
      required: true
    },

    checkOut: {
      type: Date,
      default: null
    },

    duration: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

attendanceSchema.index({ employee: 1, checkIn: -1 });

module.exports = mongoose.model("Attendance", attendanceSchema);

