const mongoose = require("mongoose");

const laptopSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    brand: { type: String, required: true },
    price: { type: Number, required: true },
    description: { type: String },
    quantity: { type: Number },
    specs: {
      processor: { type: String },
      ram: { type: String },
      storage: { type: String },
      screen: { type: String },
      battery: { type: String },
      weight: { type: String },
    },
    image: { type: String }, // Thêm trường image để lưu đường dẫn ảnh
    isDeleted: { type: Boolean, default: false }, // Đánh dấu đã xóa mềm
  },
  { timestamps: true }
);

const Laptop = mongoose.model("Laptop", laptopSchema);

module.exports = Laptop;
