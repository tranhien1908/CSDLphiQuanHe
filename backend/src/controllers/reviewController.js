const mongoose = require("mongoose");
const Review = require("../models/Review");
const Laptop = require("../models/Laptop");
const Invoice = require("../models/Invoice");
const User = require("../models/User");

const eligibleStatuses = ["paid", "shipped", "completed"];

exports.getProductReviews = async (req, res) => {
  try {
    const { laptopId } = req.params;
    if (!mongoose.isValidObjectId(laptopId)) {
      return res.status(400).json({ error: "Mã sản phẩm không hợp lệ." });
    }
    const laptop = await Laptop.findOne({ _id: laptopId, isDeleted: { $ne: true } }).select("_id");
    if (!laptop) return res.status(404).json({ error: "Không tìm thấy sản phẩm." });

    const [summary, reviews] = await Promise.all([
      Review.aggregate([
        { $match: { laptop: laptop._id } },
        { $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } },
      ]),
      Review.find({ laptop: laptop._id })
        .select("rating comment createdAt user")
        .populate("user", "name")
        .sort({ createdAt: -1 })
        .limit(100),
    ]);

    res.status(200).json({
      average: summary[0]?.average || 0,
      count: summary[0]?.count || 0,
      reviews,
    });
  } catch (error) {
    res.status(500).json({ error: "Không thể tải đánh giá sản phẩm." });
  }
};

exports.getInvoiceReviewStatus = async (req, res) => {
  try {
    const { invoiceId } = req.query;
    if (!mongoose.isValidObjectId(invoiceId)) {
      return res.status(400).json({ error: "Mã đơn hàng không hợp lệ." });
    }
    const invoice = await Invoice.findOne({
      _id: invoiceId,
      "user.id": req.user.id,
      isDeleted: { $ne: true },
    }).select("items status");
    if (!invoice) return res.status(404).json({ error: "Không tìm thấy đơn hàng." });

    const laptopIds = invoice.items.map((item) => item.laptop.id);
    const reviews = await Review.find({
      invoice: invoice._id,
      user: req.user.id,
      laptop: { $in: laptopIds },
    })
      .select("laptop rating comment createdAt")
      .lean();
    res.status(200).json({ eligible: eligibleStatuses.includes(invoice.status), reviews });
  } catch (error) {
    res.status(500).json({ error: "Không thể tải trạng thái đánh giá." });
  }
};

exports.createReview = async (req, res) => {
  try {
    const { invoiceId, laptopId, rating, comment } = req.body;
    if (!mongoose.isValidObjectId(invoiceId) || !mongoose.isValidObjectId(laptopId)) {
      return res.status(400).json({ error: "Đơn hàng hoặc sản phẩm không hợp lệ." });
    }
    const numericRating = Number(rating);
    const cleanComment = typeof comment === "string" ? comment.trim() : "";
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ error: "Vui lòng chọn số sao từ 1 đến 5." });
    }
    if (cleanComment.length < 3 || cleanComment.length > 1000) {
      return res.status(400).json({ error: "Bình luận cần từ 3 đến 1000 ký tự." });
    }

    const user = await User.findById(req.user.id);
    if (!user || user.role !== "user" || user.isBlocked || user.isDeleted || user.status === "blocked") {
      return res.status(403).json({ error: "Tài khoản này không thể gửi đánh giá." });
    }

    const invoice = await Invoice.findOne({
      _id: invoiceId,
      "user.id": user._id,
      status: { $in: eligibleStatuses },
      isDeleted: { $ne: true },
      "items.laptop.id": laptopId,
    }).select("_id");
    if (!invoice) {
      return res.status(403).json({ error: "Chỉ có thể đánh giá sản phẩm thuộc đơn đã thanh toán của bạn." });
    }
    const laptop = await Laptop.findOne({ _id: laptopId, isDeleted: { $ne: true } }).select("_id");
    if (!laptop) return res.status(404).json({ error: "Không tìm thấy sản phẩm." });

    const review = await Review.create({
      laptop: laptop._id,
      user: user._id,
      invoice: invoice._id,
      rating: numericRating,
      comment: cleanComment,
    });
    res.status(201).json({ message: "Cảm ơn bạn đã đánh giá sản phẩm.", review });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "Bạn đã đánh giá sản phẩm này trong đơn hàng này rồi." });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: "Không thể lưu đánh giá." });
  }
};
