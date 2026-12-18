const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    laptop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Laptop",
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    invoice: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Invoice",
      required: true,
    },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, trim: true, minlength: 3, maxlength: 1000, required: true },
  },
  { timestamps: true }
);

// Mỗi user được đánh giá lại cùng sản phẩm khi mua ở một đơn hàng khác.
reviewSchema.index({ invoice: 1, laptop: 1, user: 1 }, { unique: true });
reviewSchema.index({ laptop: 1, createdAt: -1 });

module.exports = mongoose.model("Review", reviewSchema);
