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

router.get("/", getAllInvoices);
router.post("/", createInvoice);
router.get("/:id", getInvoice);
router.put("/:id", updateInvoice);
router.patch("/:id", softDeleteInvoice);
router.delete("/:id", hardDeleteInvoice);

module.exports = router;
