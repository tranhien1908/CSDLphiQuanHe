const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const multer = require("multer");
const userRoutes = require("./routes/userRouter");
const laptopRoutes = require("./routes/laptopRoutes");
const optionsRoutes = require("./routes/optionsRouter");
const invoiceRoutes = require("./routes/invoiceRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
require("dotenv").config();

const app = express();

// Middleware xử lý form-urlencoded (kể cả form-data)
app.use(express.urlencoded({ extended: true })); // Chỉ cần một middleware này để xử lý form-data

// Middleware xử lý JSON
app.use(express.json());

// Middleware xử lý form-data
const upload = multer();
app.use(upload.none());

// Middleware xử lý form-data với ảnh
app.use(upload.single("image"));

// Middleware khác
app.use(cors());
app.use(morgan("dev"));

// Routes
app.use("/api/users", userRoutes);
app.use("/api/laptops", laptopRoutes);
app.use("/api/options", optionsRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/reviews", reviewRoutes);

module.exports = app;
