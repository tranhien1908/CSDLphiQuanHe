const express = require("express");
const { getLaptopOptions } = require("../controllers/optionsController");
const router = express.Router();

// Route get options
router.get("/", getLaptopOptions);

module.exports = router;
