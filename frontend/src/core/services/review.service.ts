import api from "../config/api";

class ReviewService {
  async getProductReviews(laptopId: string) {
    const res = await api.get(`/reviews/product/${laptopId}`);
    return res.data;
  }

  async getInvoiceReviewStatus(invoiceId: string) {
    const res = await api.get("/reviews/mine", { params: { invoiceId } });
    return res.data;
  }

  async createReview(data: {
    invoiceId: string;
    laptopId: string;
    rating: number;
    comment: string;
  }) {
    const res = await api.post("/reviews", data);
    return res.data;
  }
}

export const reviewService = new ReviewService();
