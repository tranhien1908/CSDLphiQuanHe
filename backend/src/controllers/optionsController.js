const Laptop = require("../models/Laptop");

exports.getLaptopOptions = async (req, res) => {
  const options = {
    brands: [],
    processors: [
      { key: "intel_i3", name: "Intel Core i3" },
      { key: "intel_i5", name: "Intel Core i5" },
      { key: "intel_i7", name: "Intel Core i7" },
      { key: "intel_i9", name: "Intel Core i9" },
      { key: "amd_ryzen_3", name: "AMD Ryzen 3" },
      { key: "amd_ryzen_5", name: "AMD Ryzen 5" },
      { key: "amd_ryzen_7", name: "AMD Ryzen 7" },
      { key: "amd_ryzen_9", name: "AMD Ryzen 9" },
      { key: "apple_m1", name: "Apple M1" },
      { key: "apple_m2", name: "Apple M2" },
    ],
    ram: [
      { key: "4gb", name: "4GB" },
      { key: "8gb", name: "8GB" },
      { key: "16gb", name: "16GB" },
      { key: "32gb", name: "32GB" },
      { key: "64gb", name: "64GB" },
    ],
    storage: [
      { key: "128gb_ssd", name: "128GB SSD" },
      { key: "256gb_ssd", name: "256GB SSD" },
      { key: "512gb_ssd", name: "512GB SSD" },
      { key: "1tb_ssd", name: "1TB SSD" },
      { key: "2tb_ssd", name: "2TB SSD" },
      { key: "1tb_hdd", name: "1TB HDD" },
      { key: "2tb_hdd", name: "2TB HDD" },
    ],
    screenSizes: [
      { key: "13_inch", name: "13 inch" },
      { key: "14_inch", name: "14 inch" },
      { key: "15_inch", name: "15 inch" },
      { key: "16_inch", name: "16 inch" },
      { key: "17_inch", name: "17 inch" },
    ],
    battery: [
      { key: "3_5_hours", name: "3-5 giờ" },
      { key: "5_8_hours", name: "5-8 giờ" },
      { key: "8_12_hours", name: "8-12 giờ" },
      { key: "12_plus_hours", name: "Trên 12 giờ" },
    ],
  };

  try {
    const brands = await Laptop.distinct("brand", { isDeleted: { $ne: true } });
    options.brands = brands
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, "vi"))
      .map((brand) => ({ key: brand, name: brand }));
    res.status(200).json(options);
  } catch (error) {
    res.status(500).json({ error: "Không thể tải danh sách bộ lọc." });
  }
};
