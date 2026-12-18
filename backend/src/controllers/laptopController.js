const Laptop = require("../models/Laptop");
const mongoose = require("mongoose");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const validateLaptop = (data, { partial = false } = {}) => {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return "Dữ liệu sản phẩm không hợp lệ.";
  }
  if (!partial || data.price !== undefined) {
    if (!Number.isFinite(Number(data.price)) || Number(data.price) <= 0) {
      return "Giá sản phẩm phải lớn hơn 0.";
    }
  }
  for (const field of ["name", "brand"]) {
    if (data[field] !== undefined && !data[field]?.trim()) {
      return field === "name" ? "Tên sản phẩm không được để trống." : "Thương hiệu không được để trống.";
    }
  }
  if (data.quantity !== undefined && data.quantity !== null) {
    if (!Number.isInteger(Number(data.quantity)) || Number(data.quantity) < 0) {
      return "Số lượng tồn kho phải là số nguyên không âm.";
    }
  }
  if (!partial && (!data.name?.trim() || !data.brand?.trim())) {
    return "Tên và thương hiệu là bắt buộc.";
  }
  return null;
};

// Tạo sản phẩm Laptop
exports.createLaptop = async (req, res) => {
  try {
    const validationError = validateLaptop(req.body);
    if (validationError) return res.status(400).json({ error: validationError });
    const newLaptop = new Laptop(req.body);
    await newLaptop.save();
    res
      .status(201)
      .json({ message: "Laptop created successfully", laptop: newLaptop });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.getAllLaptops = async (req, res) => {
  try {
    const {
      brand,
      processor,
      ram,
      storage,
      screenSize,
      battery,
      minPrice,
      maxPrice,
      name,
      minStock,
      maxStock,
      inStock,
      sortBy = "createdAt",
      sortOrder = "desc",
      page,
      limit,
    } = req.query;

    for (const [label, value] of Object.entries({ minPrice, maxPrice, minStock, maxStock })) {
      if (value !== undefined && (!Number.isFinite(Number(value)) || Number(value) < 0)) {
        return res.status(400).json({ error: `${label} phải là số không âm.` });
      }
    }
    if (minPrice !== undefined && maxPrice !== undefined && Number(minPrice) > Number(maxPrice)) {
      return res.status(400).json({ error: "Giá thấp nhất không được lớn hơn giá cao nhất." });
    }

    const filter = {};

    Object.assign(filter, {
      isDeleted: { $ne: true },
      brand,
      "specs.processor": processor,
      "specs.ram": ram,
      "specs.storage": storage,
      "specs.screen": screenSize,
      "specs.battery": battery,
      price:
        minPrice !== undefined || maxPrice !== undefined
          ? {
              $gte: minPrice !== undefined ? Number(minPrice) : undefined,
              $lte: maxPrice !== undefined ? Number(maxPrice) : undefined,
            }
          : undefined,
      name: name?.trim()
        ? { $regex: new RegExp(escapeRegex(name.trim()), "i") }
        : undefined,
      quantity:
        minStock !== undefined || maxStock !== undefined || inStock !== undefined
          ? {
              ...(minStock !== undefined ? { $gte: Number(minStock) } : {}),
              ...(maxStock !== undefined ? { $lte: Number(maxStock) } : {}),
              ...(inStock === "true" ? { $gt: 0 } : {}),
              ...(inStock === "false" ? { $lte: 0 } : {}),
            }
          : undefined,
    });

    // Loại bỏ các trường undefined
    for (const key in filter) {
      if (filter[key] === undefined) {
        delete filter[key];
      }
    }

    const allowedSortFields = ["name", "price", "quantity", "createdAt"];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
    const sortDirection = sortOrder === "asc" ? 1 : -1;
    const hasPagination = page !== undefined || limit !== undefined;
    const pageNumber = Math.max(1, Number.parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 12));
    const query = Laptop.find(filter).sort({ [sortField]: sortDirection });

    if (!hasPagination) {
      return res.status(200).json(await query.exec());
    }

    const [laptops, total] = await Promise.all([
      query.skip((pageNumber - 1) * pageSize).limit(pageSize).exec(),
      Laptop.countDocuments(filter),
    ]);
    res.status(200).json({
      data: laptops,
      pagination: {
        page: pageNumber,
        limit: pageSize,
        total,
        pages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Lấy chi tiết một sản phẩm Laptop
exports.getLaptop = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Mã sản phẩm không hợp lệ." });
    }
    const laptop = await Laptop.findOne({ _id: req.params.id, isDeleted: { $ne: true } });
    if (!laptop) return res.status(404).json({ error: "Laptop not found" });
    res.status(200).json({ laptop });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Cập nhật sản phẩm Laptop
exports.updateLaptop = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Mã sản phẩm không hợp lệ." });
    }
    const validationError = validateLaptop(req.body, { partial: true });
    if (validationError) return res.status(400).json({ error: validationError });
    const laptop = await Laptop.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!laptop) return res.status(404).json({ error: "Laptop not found" });
    res.status(200).json({ message: "Laptop updated successfully", laptop });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Xóa sản phẩm Laptop
exports.deleteLaptop = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Mã sản phẩm không hợp lệ." });
    }
    const laptop = await Laptop.findByIdAndDelete(req.params.id);
    if (!laptop) return res.status(404).json({ error: "Laptop not found" });
    res.status(200).json({ message: "Laptop deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// xóa mềm sản phẩm Laptop
exports.softDeleteLaptop = async (req, res) => {
  const { id } = req.params;
  try {
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Mã sản phẩm không hợp lệ." });
    }
    const laptop = await Laptop.findByIdAndUpdate(
      id,
      { isDeleted: true }, // Đánh dấu là đã xóa
      { new: true }
    );

    if (!laptop) {
      return res.status(404).json({ error: "Laptop not found" });
    }

    res
      .status(200)
      .json({ message: "Laptop soft deleted successfully", laptop });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
