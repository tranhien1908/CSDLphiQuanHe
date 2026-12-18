const express = require("express");
const router = express.Router();
const laptopController = require("../controllers/laptopController");
const { verifyToken, isAdmin } = require("../middlewares/authMiddleware");

// Tạo sản phẩm Laptop
router.post("/", verifyToken, isAdmin, laptopController.createLaptop);

// Lấy tất cả sản phẩm Laptop
router.get("/", laptopController.getAllLaptops);

// Lấy chi tiết một sản phẩm Laptop
router.get("/:id", laptopController.getLaptop);

// Cập nhật sản phẩm Laptop
router.put("/:id", verifyToken, isAdmin, laptopController.updateLaptop);

// Xóa sản phẩm Laptop
router.delete("/:id", verifyToken, isAdmin, laptopController.deleteLaptop);

// Route xóa mềm laptop
router.patch("/:id", verifyToken, isAdmin, laptopController.softDeleteLaptop);

module.exports = router;
