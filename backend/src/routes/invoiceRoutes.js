const express = require("express");
const {
  createInvoice,
  getInvoice,
  getAllInvoices,
  updateInvoice,
  softDeleteInvoice,
  hardDeleteInvoice,
} = require("../controllers/invoiceController");
const router = express.Router();
const { verifyToken, isAdmin } = require("../middlewares/authMiddleware");

router.get("/", verifyToken, getAllInvoices);
router.post("/", verifyToken, createInvoice);
router.get("/:id", verifyToken, getInvoice);
router.put("/:id", verifyToken, updateInvoice);
router.patch("/:id", verifyToken, isAdmin, softDeleteInvoice);
router.delete("/:id", verifyToken, isAdmin, hardDeleteInvoice);

module.exports = router;
