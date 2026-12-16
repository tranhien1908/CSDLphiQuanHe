const mongoose = require("mongoose");

const invoiceSchema = new mongoose.Schema(
  {
    user: {
      id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
      name: { type: String, required: true },
      email: { type: String, required: true },
    },
    items: [
      {
        laptop: {
          id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Laptop",
            required: true,
          },
          name: { type: String, required: true },
          brand: { type: String, required: true },
          price: { type: Number, required: true },
          image: { type: String },
          specs: {
            processor: { type: String },
            ram: { type: String },
            storage: { type: String },
            screen: { type: String },
            battery: { type: String },
            weight: { type: String },
          },
        },
        quantity: { type: Number, required: true }, // Số lượng laptop
      },
    ],
    totalAmount: { type: Number, required: true }, // Tổng tiền hóa đơn
    status: {
      type: String,
      enum: ["pending", "paid", "shipped", "completed", "cancelled"], // Trạng thái hóa đơn
      default: "pending",
    },
    address: { type: String },
    phoneNumber: { type: String },
    isDeleted: { type: Boolean, default: false }, // Đánh dấu xóa mềm
  },
  { timestamps: true } // Tự động thêm createdAt và updatedAt
);

const Invoice = mongoose.model("Invoice", invoiceSchema);

module.exports = Invoice;
