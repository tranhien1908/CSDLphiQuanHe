const express = require("express");
const router = express.Router();
const {
  loginUser,
  signupUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  softDeleteUser,
  getUserInfo,
} = require("../controllers/userController");
const { verifyToken, isAdmin } = require("../middlewares/authMiddleware");

// router.post("/signup",verifyToken, signupUser);
router.post("/signup", signupUser);

// Route đăng nhập
router.post("/login", loginUser);

router.get("/user-info", getUserInfo);

router.get("/", verifyToken, isAdmin, getAllUsers);

router.get("/:id", verifyToken, getUserById);

router.put("/:id", verifyToken, updateUser); // Update user (block/unblock)

router.delete("/:id", verifyToken, isAdmin, deleteUser); // Hard delete user

router.patch("/:id", verifyToken, isAdmin, softDeleteUser); // Soft delete user

module.exports = router;
