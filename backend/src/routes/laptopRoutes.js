const express = require("express");
const router = express.Router();
const laptopController = require("../controllers/laptopController");

// Tạo sản phẩm Laptop
router.post("/", laptopController.createLaptop);

// Lấy tất cả sản phẩm Laptop
router.get("/", laptopController.getAllLaptops);

// Lấy chi tiết một sản phẩm Laptop
router.get("/:id", laptopController.getLaptop);

// Cập nhật sản phẩm Laptop
router.put("/:id", laptopController.updateLaptop);

// Xóa sản phẩm Laptop
router.delete("/:id", laptopController.deleteLaptop);

// Route xóa mềm laptop
router.patch("/:id", laptopController.softDeleteLaptop);

module.exports = router;
