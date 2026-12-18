const jwt = require("jsonwebtoken");
const User = require("../models/User");

exports.verifyToken = (req, res, next) => {
  const authorization = req.header("Authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice(7)
    : authorization;
  if (!token) {
    return res.status(401).json({ error: "Access denied, token missing" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Gắn thông tin user vào request
    next();
  } catch (error) {
    res.status(401).json({ error: "Invalid token" });
  }
};

// Middleware để kiểm tra role admin
exports.isAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.user?.id || req.user?._id);

    if (
      !user ||
      user.role !== "admin" ||
      user.isBlocked === true ||
      user.isDeleted === true ||
      user.status === "blocked"
    ) {
      return res.status(403).json({ error: "Access denied. Admins only." });
    }

    req.user = user; // Gắn user vào request
    next();
  } catch (error) {
    res.status(500).json({ error: "Không thể xác minh quyền quản trị." });
  }
};
