const Invoice = require("../models/Invoice");
const Laptop = require("../models/Laptop");
const User = require("../models/User");
const Stripe = require("stripe");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const mongoose = require("mongoose");

const getCurrentUser = (req) => User.findById(req.user?.id);

exports.createInvoice = async (req, res) => {
  try {
    const { items, address, phoneNumber } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Đơn hàng cần có ít nhất một sản phẩm." });
    }
    if (!address?.trim() || !phoneNumber?.trim()) {
      return res.status(400).json({ error: "Vui lòng nhập địa chỉ và số điện thoại." });
    }

    // Kiểm tra người dùng
    const user = await getCurrentUser(req);
    if (!user || user.isBlocked || user.isDeleted || user.status === "blocked") {
      return res.status(403).json({ error: "Tài khoản không thể đặt hàng." });
    }

    // Tính tổng tiền và chuẩn bị thông tin chi tiết laptop
    let totalAmount = 0;
    const itemDetails = [];

    for (const item of items) {
      const quantity = Number(item.quantity);
      if (!mongoose.isValidObjectId(item.laptop) || !Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({ error: "Sản phẩm hoặc số lượng trong đơn không hợp lệ." });
      }
      const laptop = await Laptop.findById(item.laptop);
      if (!laptop || laptop.isDeleted) {
        return res
          .status(404)
          .json({ error: `Laptop with ID ${item.laptop} not found` });
      }

      if (laptop.quantity != null && quantity > laptop.quantity) {
        return res.status(409).json({
          error: `Sản phẩm ${laptop.name} chỉ còn ${laptop.quantity} chiếc.`,
        });
      }

      // Tính giá trị dựa trên số lượng
      const priceForItem = laptop.price * quantity;
      totalAmount += priceForItem;

      itemDetails.push({
        laptop: {
          id: laptop._id,
          name: laptop.name,
          brand: laptop.brand,
          price: laptop.price,
          specs: laptop.specs,
          image: laptop.image,
        },
        quantity,
      });
    }

    // Tạo hóa đơn
    const invoice = new Invoice({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
      items: itemDetails,
      address,
      phoneNumber,
      totalAmount,
    });

    const savedInvoice = await invoice.save();

    // Create a payment intent with Stripe
    const paymentIntent = await stripe.paymentIntents.create({
      amount: totalAmount, // Stripe expects amount in the smallest currency unit (e.g., cents for USD)
      currency: "vnd", // Update with your currency
      metadata: {
        invoiceId: savedInvoice._id.toString(), // Ensure it's a string
      },
    });

    // Return the payment intent client secret to the frontend
    res.status(201).json({
      message: "Invoice created and payment intent generated successfully",
      invoice: savedInvoice,
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getInvoice = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Mã đơn hàng không hợp lệ." });
    }
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return res.status(404).json({ error: "Invoice not found" });
    }

    const user = await getCurrentUser(req);
    if (!user || user.isBlocked || user.isDeleted || user.status === "blocked") {
      return res.status(403).json({ error: "Tài khoản không được truy cập đơn hàng." });
    }
    const isOwner = invoice.user.id.toString() === req.user.id;
    if (!user || (user.role !== "admin" && !isOwner)) {
      return res.status(403).json({ error: "Bạn không có quyền xem đơn hàng này." });
    }

    res.status(200).json(invoice);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAllInvoices = async (req, res) => {
  try {
    // Lấy tất cả query parameters từ request
    const {
      isDeleted,
      status,
      minPrice,
      maxPrice,
      brand,
      processor,
      ram,
      storage,
      screenSize,
      battery,
      phoneNumber,
      userId,
    } = req.query;

    // Khởi tạo đối tượng filter rỗng
    const filter = {};

    // Dùng Object.assign để thêm điều kiện lọc vào filter
    Object.assign(filter, {
      isDeleted: isDeleted !== undefined ? isDeleted === "true" : false,
      status: status ? { $regex: new RegExp(status.trim(), "i") } : undefined,
      totalAmount:
        minPrice || maxPrice
          ? {
              $gte: minPrice ? Number(minPrice) : undefined,
              $lte: maxPrice ? Number(maxPrice) : undefined,
            }
          : undefined,
      "items.laptop.brand": brand,
      "items.laptop.specs.processor": processor,
      "items.laptop.specs.ram": ram,
      "items.laptop.specs.storage": storage,
      "items.laptop.specs.screen": screenSize,
      "items.laptop.specs.battery": battery,
      phoneNumber: phoneNumber
        ? { $regex: new RegExp(phoneNumber.trim(), "i") }
        : undefined, // Không phân biệt hoa thường,
      "user.id": userId && mongoose.isValidObjectId(userId)
        ? new mongoose.Types.ObjectId(userId)
        : undefined,
    });

    // Loại bỏ các trường có giá trị undefined
    for (const key in filter) {
      if (filter[key] === undefined) {
        delete filter[key];
      }
    }

    const currentUser = await getCurrentUser(req);
    if (!currentUser) return res.status(401).json({ error: "Tài khoản không tồn tại." });
    if (currentUser.isBlocked || currentUser.isDeleted || currentUser.status === "blocked") {
      return res.status(403).json({ error: "Tài khoản không được truy cập đơn hàng." });
    }
    if (currentUser.role !== "admin") {
      filter["user.id"] = currentUser._id;
    }

    // Truy vấn dữ liệu với filter, nếu filter trống thì lấy tất cả hóa đơn
    const invoices = await Invoice.find(filter);

    res.status(200).json(invoices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateInvoice = async (req, res) => {
  try {
    const invoiceId = req.params.id;
    const { status, items } = req.body; // Đảm bảo các trường dữ liệu như status, items được truyền trong body

    // Kiểm tra sự tồn tại của hóa đơn
    const invoice = await Invoice.findById(invoiceId);
    if (!invoice) {
      return res.status(404).json({ error: "Hóa đơn không tồn tại." });
    }

    const currentUser = await getCurrentUser(req);
    const isOwner = invoice.user.id.toString() === req.user.id;
    const isAdmin = currentUser?.role === "admin";
    if (!currentUser || currentUser.isBlocked || currentUser.isDeleted || currentUser.status === "blocked") {
      return res.status(403).json({ error: "Tài khoản không được cập nhật đơn hàng." });
    }
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: "Bạn không có quyền cập nhật đơn hàng này." });
    }
    if (!isAdmin && (items || status !== "paid")) {
      return res.status(403).json({ error: "Khách hàng chỉ được xác nhận thanh toán đơn của mình." });
    }

    // Cập nhật trạng thái hóa đơn (nếu có)
    if (status) {
      invoice.status = status;
    }

    if (items) {
      // Tính tổng tiền và chuẩn bị thông tin chi tiết laptop
      let totalAmount = 0;
      const itemDetails = [];

      for (const item of items) {
        const laptop = await Laptop.findById(item.laptop);
        if (!laptop) {
          return res
            .status(404)
            .json({ error: `Laptop with ID ${item.laptop} not found` });
        }

        // Tính giá trị dựa trên số lượng
        const priceForItem = laptop.price * item.quantity;
        totalAmount += priceForItem;

        itemDetails.push({
          laptop: {
            id: laptop._id,
            name: laptop.name,
            brand: laptop.brand,
            price: laptop.price,
            specs: laptop.specs,
          },
          quantity: item.quantity,
        });
      }

      invoice.items = itemDetails;
      invoice.totalAmount = totalAmount;
    }

    // Cập nhật hóa đơn mới
    await invoice.save();

    res
      .status(200)
      .json({ message: "Hóa đơn đã được cập nhật thành công.", invoice });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.softDeleteInvoice = async (req, res) => {
  try {
    const invoiceId = req.params.id;

    // Kiểm tra sự tồn tại của hóa đơn
    const invoice = await Invoice.findById(invoiceId);
    if (!invoice) {
      return res.status(404).json({ error: "Hóa đơn không tồn tại." });
    }

    // Cập nhật trường isDeleted thành true
    invoice.isDeleted = true;

    // Lưu lại hóa đơn đã thay đổi
    await invoice.save();

    res
      .status(200)
      .json({ message: "Hóa đơn đã được xóa mềm thành công.", invoice });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.hardDeleteInvoice = async (req, res) => {
  try {
    const invoiceId = req.params.id;

    // Kiểm tra sự tồn tại của hóa đơn
    const invoice = await Invoice.findByIdAndDelete(invoiceId);
    if (!invoice) {
      return res.status(404).json({ error: "Hóa đơn không tồn tại." });
    }
    res.status(200).json({ message: "Hóa đơn đã được xóa cứng thành công." });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
