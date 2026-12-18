const express = require("express");
const { verifyToken } = require("../middlewares/authMiddleware");
const reviewController = require("../controllers/reviewController");

const router = express.Router();

router.get("/product/:laptopId", reviewController.getProductReviews);
router.get("/mine", verifyToken, reviewController.getInvoiceReviewStatus);
router.post("/", verifyToken, reviewController.createReview);

module.exports = router;
