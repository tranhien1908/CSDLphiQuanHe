const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["user", "admin"], // Chỉ nhận 2 giá trị là user hoặc admin
      default: "user", // Giá trị mặc định là user
    },
    // Giữ tương thích với dữ liệu export cũ có status=active/blocked.
    status: { type: String, enum: ["active", "blocked"] },
    isBlocked: { type: Boolean, default: false }, // Trạng thái tài khoản
    isDeleted: { type: Boolean, default: false }, // Đánh dấu đã xóa mềm
  },
  { timestamps: true } // Thêm createdAt và updatedAt
);

const User = mongoose.model("User", userSchema);

module.exports = User;
