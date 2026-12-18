const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const isUserBlocked = (user) =>
  user.isBlocked === true || user.status === "blocked";

const userResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isBlocked: isUserBlocked(user),
  isDeleted: user.isDeleted === true,
});

exports.signupUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Kiểm tra xem đã nhập đầy đủ thông tin chưa
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Tất cả các trường là bắt buộc." });
    }

    // Kiểm tra xem email đã tồn tại chưa
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ error: "Tài khoản với email này đã tồn tại." });
    }

    // Hash mật khẩu
    const saltRounds = 10; // Độ mạnh của salt
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Tạo người dùng mới
    const newUser = new User({
      name,
      email,
      password: hashedPassword, // Lưu mật khẩu đã hash
    });

    // Lưu vào database
    await newUser.save();

    // Đáp ứng kết quả
    res.status(201).json({
      message: "Đăng ký tài khoản thành công.",
      user: {
        ...userResponse(newUser),
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.loginUser = async (req, res) => {
  try {
    const { email, password, isAdmin } = req.body;

    // Kiểm tra đầu vào
    if (!email || !password) {
      return res.status(400).json({ error: "Email và mật khẩu là bắt buộc." });
    }

    // Tìm người dùng theo email
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(401)
        .json({ error: "Email hoặc mật khẩu không hợp lệ." }); // Không tìm thấy user
    }
    // So sánh mật khẩu
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch || (isAdmin && user?.role != "admin")) {
      return res
        .status(401)
        .json({ error: "Email hoặc mật khẩu không hợp lệ." }); // Sai mật khẩu
    }

    // Kiểm tra trạng thái tài khoản
    if (isUserBlocked(user)) {
      return res.status(403).json({ error: "Tài khoản của bạn đã bị chặn." });
    }

    if (user.isDeleted === true) {
      return res.status(403).json({ error: "Tài khoản đã bị xóa." });
    }

    // Tạo token
    const token = jwt.sign(
      { id: user._id, role: user.role }, // Payload
      process.env.JWT_SECRET, // Secret key
      { expiresIn: "1d" } // Thời gian sống của token
    );

    // Gửi phản hồi
    res.status(200).json({
      message: "Đăng nhập thành công.",
      token, // Token để sử dụng xác thực trong các API khác
      user: {
        ...userResponse(user),
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getUserInfo = async (req, res) => {
  try {
    // Lấy token từ header Authorization
    const token = req.header("Authorization")?.replace("Bearer ", "");

    // Kiểm tra nếu không có token
    if (!token) {
      return res.status(401).json({ error: "Vui lòng cung cấp token." });
    }

    // Xác minh token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Tìm người dùng trong cơ sở dữ liệu
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(404).json({ error: "Không tìm thấy người dùng." });
    }

    // Trả về thông tin người dùng
    res.status(200).json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    // Xử lý lỗi trong khi xác thực token
    res.status(500).json({ error: error.message });
  }
};

// Lấy toàn bộ người dùng
exports.getAllUsers = async (req, res) => {
  try {
    // Lấy query từ request
    const { isDeleted, isBlocked } = req.query;

    // Tạo bộ lọc động
    const filter = {};
    if (isDeleted !== undefined) {
      filter.isDeleted = isDeleted === "true"; // Chuyển "true"/"false" sang boolean
    }
    if (isBlocked !== undefined) {
      filter.isBlocked = isBlocked === "true";
    }

    // Tìm người dùng với bộ lọc
    const users = await User.find(filter).select("-password");

    res.status(200).json(
      users.map((user) => ({
        ...user.toObject(),
        isBlocked: isUserBlocked(user),
        isDeleted: user.isDeleted === true,
      }))
    );
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getUserById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Mã người dùng không hợp lệ." });
    }
    const requester = await User.findById(req.user.id);
    if (!requester || (requester.role !== "admin" && requester._id.toString() !== req.params.id)) {
      return res.status(403).json({ error: "Bạn không có quyền xem tài khoản này." });
    }
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Mã người dùng không hợp lệ." });
    }
    const requester = await User.findById(req.user.id);
    const isAdmin = requester?.role === "admin";
    if (!requester || (!isAdmin && requester._id.toString() !== req.params.id)) {
      return res.status(403).json({ error: "Bạn không có quyền cập nhật tài khoản này." });
    }
    const allowedFields = isAdmin
      ? ["name", "email", "role", "isBlocked", "isDeleted", "status"]
      : ["name", "email"];
    const data = Object.fromEntries(
      Object.entries(req.body || {}).filter(([key]) => allowedFields.includes(key))
    );
    if (data.isBlocked !== undefined) {
      data.status = data.isBlocked ? "blocked" : "active";
    } else if (data.status !== undefined) {
      data.isBlocked = data.status === "blocked";
    }
    if (!Object.keys(data).length) {
      return res.status(400).json({ error: "Không có thông tin hợp lệ để cập nhật." });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { $set: data }, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({ message: "User updated successfully", user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.softDeleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({ message: "User soft-deleted successfully", user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
