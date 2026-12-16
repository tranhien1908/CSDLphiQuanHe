const Laptop = require("../models/Laptop");

// Tạo sản phẩm Laptop
exports.createLaptop = async (req, res) => {
  try {
    const newLaptop = new Laptop(req.body);
    await newLaptop.save();
    res
      .status(201)
      .json({ message: "Laptop created successfully", laptop: newLaptop });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAllLaptops = async (req, res) => {
  try {
    const {
      isDeleted,
      brand,
      processor,
      ram,
      storage,
      screenSize,
      battery,
      minPrice,
      maxPrice,
      name,
    } = req.query;

    const filter = {};

    Object.assign(filter, {
      isDeleted: isDeleted !== undefined ? isDeleted === "true" : false,
      brand,
      "specs.processor": processor,
      "specs.ram": ram,
      "specs.storage": storage,
      "specs.screen": screenSize,
      "specs.battery": battery,
      price:
        minPrice || maxPrice
          ? {
              $gte: minPrice ? Number(minPrice) : undefined,
              $lte: maxPrice ? Number(maxPrice) : undefined,
            }
          : undefined,
      name: name ? { $regex: new RegExp(name.trim(), "i") } : undefined, // Không phân biệt hoa thường
    });

    // Loại bỏ các trường undefined
    for (const key in filter) {
      if (filter[key] === undefined) {
        delete filter[key];
      }
    }

    console.log("Filter trước khi query:", filter);

    const laptops = await Laptop.find(filter);

    res.status(200).json(laptops);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Lấy chi tiết một sản phẩm Laptop
exports.getLaptop = async (req, res) => {
  try {
    const laptop = await Laptop.findById(req.params.id);
    if (!laptop) return res.status(404).json({ error: "Laptop not found" });
    res.status(200).json({ laptop });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Cập nhật sản phẩm Laptop
exports.updateLaptop = async (req, res) => {
  try {
    const laptop = await Laptop.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!laptop) return res.status(404).json({ error: "Laptop not found" });
    res.status(200).json({ message: "Laptop updated successfully", laptop });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Xóa sản phẩm Laptop
exports.deleteLaptop = async (req, res) => {
  try {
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
