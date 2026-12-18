import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { laptopService } from "../../../core/services/laptop.service";
import { useStoreContext } from "../../../context/MyContext";
import { useState } from "react";
import { message, Spin, Result, Rate, Empty } from "antd";
import { reviewService } from "../../../core/services/review.service";
import "./ProductDetail.css";

type CartItem = {
  id: string;
  quantity: number;
};

const ProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const { options, setIsChange, isChange, user } =
    useStoreContext();

  const [quantity, setQuantity] = useState(1);

  const {
    data,
    isLoading,
    isError
  } = useQuery({
    queryKey: ["laptop-detail", slug],
    queryFn: () => laptopService.getOneLaptop(slug),
    enabled: Boolean(slug)
  });

  const laptop = data?.laptop;

  const { data: reviewData, isLoading: reviewsLoading } = useQuery({
    queryKey: ["product-reviews", slug],
    queryFn: () => reviewService.getProductReviews(slug as string),
    enabled: Boolean(slug),
  });

  // Chuyển mã thông số thành tên hiển thị
  const getOptionName = (
    value: string | undefined,
    category: string
  ) => {
    if (!value) return "Chưa cập nhật";

    const list = options?.[category];

    if (!Array.isArray(list)) return value;

    return (
      list.find((option: any) => option.key === value)?.name ||
      value
    );
  };

  // Định dạng giá tiền Việt Nam
  const formatPrice = (price: number) => {
    return Number(price).toLocaleString("vi-VN") + " ₫";
  };

  // Số lượng tồn kho
  const stock =
    laptop?.quantity == null
      ? null
      : Math.max(0, Number(laptop.quantity));

  const outOfStock = stock !== null && stock <= 0;

  // Thêm vào giỏ hàng
  const addCart = () => {
    if (!user) {
      message.info("Vui lòng đăng nhập để mua hàng");
      navigate("/login");
      return;
    }

    if (!laptop?._id) return;

    if (outOfStock) {
      message.warning("Sản phẩm đã hết hàng");
      return;
    }

    try {
      const cartKey = `CART_${user.id}`;
      const stored = localStorage.getItem(cartKey);
      const parsed = stored ? JSON.parse(stored) : [];

      const cart: CartItem[] = Array.isArray(parsed)
        ? parsed
        : [];

      const existing = cart.find(
        (item) => item.id === laptop._id
      );

      const currentQuantity = Number(
        existing?.quantity || 0
      );

      // Kiểm tra số lượng trong giỏ hàng
      if (
        stock !== null &&
        currentQuantity + quantity > stock
      ) {
        message.warning(
          "Số lượng trong giỏ hàng vượt tồn kho"
        );
        return;
      }

      const nextCart = existing
        ? cart.map((item) =>
            item.id === laptop._id
              ? {
                  ...item,
                  quantity:
                    Number(item.quantity) + quantity
                }
              : item
          )
        : [
            ...cart,
            {
              id: laptop._id,
              quantity
            }
          ];

      localStorage.setItem(
        cartKey,
        JSON.stringify(nextCart)
      );

      setIsChange(!isChange);

      message.success(
        `Đã thêm ${quantity} sản phẩm vào giỏ hàng`
      );
    } catch {
      message.error("Không thể cập nhật giỏ hàng");
    }
  };

  // Đang tải sản phẩm
  if (isLoading) {
    return (
      <div className="detail-loading">
        <Spin size="large" />
        <p>Đang tải sản phẩm...</p>
      </div>
    );
  }

  // Không tìm thấy sản phẩm
  if (isError || !laptop) {
    return (
      <Result
        status="404"
        title="Không tìm thấy sản phẩm"
        subTitle="Sản phẩm có thể đã bị xóa hoặc không tồn tại."
        extra={
          <button
            className="detail-back-button"
            onClick={() => navigate("/shop")}
          >
            Quay lại cửa hàng
          </button>
        }
      />
    );
  }

  const specs = [
    {
      label: "Thương hiệu",
      value: getOptionName(laptop.brand, "brands")
    },
    {
      label: "Bộ vi xử lý",
      value: getOptionName(
        laptop.specs?.processor,
        "processors"
      )
    },
    {
      label: "RAM",
      value: getOptionName(laptop.specs?.ram, "ram")
    },
    {
      label: "Lưu trữ",
      value: getOptionName(
        laptop.specs?.storage,
        "storage"
      )
    },
    {
      label: "Màn hình",
      value: getOptionName(
        laptop.specs?.screen,
        "screenSizes"
      )
    },
    {
      label: "Thời lượng pin",
      value: getOptionName(
        laptop.specs?.battery,
        "battery"
      )
    },
    {
      label: "Trọng lượng",
      value: laptop.specs?.weight || "Chưa cập nhật"
    }
  ];

  return (
    <main className="product-detail-page">

      <div className="container">

        {/* Đường dẫn điều hướng */}
        <nav
          className="detail-breadcrumb"
          aria-label="Đường dẫn"
        >
          <Link to="/">Trang chủ</Link>
          <span>/</span>
          <Link to="/shop">Cửa hàng</Link>
          <span>/</span>
          <strong>{laptop.name}</strong>
        </nav>

        {/* Thông tin chính */}
        <section className="detail-main">

          {/* Hình ảnh */}
          <div className="detail-image-panel">

            <span className="detail-brand">
              {getOptionName(
                laptop.brand,
                "brands"
              )}
            </span>

            {laptop.image ? (
              <img
                src={laptop.image}
                alt={laptop.name}
                className="detail-image"
              />
            ) : (
              <div className="detail-image-placeholder">
                <i className="fa fa-laptop"></i>
              </div>
            )}

          </div>

          {/* Thông tin mua hàng */}
          <div className="detail-info-panel">

            <div className="detail-label">
              NEXA LAPTOP
            </div>

            <h1 className="detail-title">
              {laptop.name}
            </h1>

            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <Rate disabled allowHalf value={reviewData?.average || 0} />
              <span>
                {reviewData?.count
                  ? `${Number(reviewData.average).toFixed(1)}/5 · ${reviewData.count} đánh giá`
                  : "Chưa có đánh giá"}
              </span>
            </div>

            <div className="detail-price">
              {formatPrice(laptop.price)}
            </div>

            <div
              className={`detail-stock ${
                outOfStock
                  ? "detail-stock-out"
                  : stock === null
                  ? "detail-stock-unknown"
                  : "detail-stock-in"
              }`}
            >
              <span className="detail-stock-dot"></span>

              {stock === null
                ? "Chưa cập nhật tồn kho"
                : outOfStock
                ? "Hết hàng"
                : `Còn hàng · ${stock} sản phẩm`}
            </div>

            <p className="detail-description">
              {laptop.description ||
                "Thông tin mô tả đang được cập nhật."}
            </p>

            {/* Thông số nổi bật */}
            <div className="detail-highlights">

              <div className="detail-highlight">
                <span>CPU</span>
                <strong>
                  {getOptionName(
                    laptop.specs?.processor,
                    "processors"
                  )}
                </strong>
              </div>

              <div className="detail-highlight">
                <span>RAM</span>
                <strong>
                  {getOptionName(
                    laptop.specs?.ram,
                    "ram"
                  )}
                </strong>
              </div>

              <div className="detail-highlight">
                <span>Lưu trữ</span>
                <strong>
                  {getOptionName(
                    laptop.specs?.storage,
                    "storage"
                  )}
                </strong>
              </div>

              <div className="detail-highlight">
                <span>Màn hình</span>
                <strong>
                  {getOptionName(
                    laptop.specs?.screen,
                    "screenSizes"
                  )}
                </strong>
              </div>

            </div>

            {/* Chọn số lượng */}
            <div className="detail-quantity">

              <label>Số lượng</label>

              <div className="quantity-control">

                <button
                  type="button"
                  aria-label="Giảm số lượng"
                  disabled={quantity <= 1}
                  onClick={() =>
                    setQuantity((q) => Math.max(1, q - 1))
                  }
                >
                  −
                </button>

                <span>{quantity}</span>

                <button
                  type="button"
                  aria-label="Tăng số lượng"
                  disabled={
                    stock !== null && quantity >= stock
                  }
                  onClick={() =>
                    setQuantity((q) =>
                      stock === null
                        ? q + 1
                        : Math.min(stock, q + 1)
                    )
                  }
                >
                  +
                </button>

              </div>

            </div>

            {/* Nút mua hàng */}
            <button
              type="button"
              className="detail-add-cart"
              onClick={addCart}
              disabled={outOfStock}
            >
              <i className="fa fa-shopping-cart"></i>

              {outOfStock
                ? "Sản phẩm hết hàng"
                : "Thêm vào giỏ hàng"}
            </button>

            <button
              type="button"
              className="detail-back-button"
              onClick={() => navigate("/shop")}
            >
              <i className="fa fa-arrow-left"></i>
              Tiếp tục mua sắm
            </button>

          </div>

        </section>

        {/* Bảng thông số kỹ thuật */}
        <section className="detail-spec-section">

          <div className="detail-section-label">
            THÔNG TIN SẢN PHẨM
          </div>

          <h2>Thông số kỹ thuật</h2>

          <div className="detail-spec-table">

            {specs.map((spec) => (
              <div
                className="detail-spec-row"
                key={spec.label}
              >
                <span>{spec.label}</span>
                <strong>{spec.value}</strong>
              </div>
            ))}

          </div>

        </section>

        {/* Mô tả sản phẩm */}
        <section className="detail-description-section">

          <h2>Mô tả sản phẩm</h2>

          <p>
            {laptop.description ||
              "Chưa có mô tả cho sản phẩm này."}
          </p>

        </section>

        <section className="detail-description-section" id="reviews">
          <h2>Đánh giá và bình luận</h2>
          {reviewsLoading ? (
            <Spin />
          ) : reviewData?.reviews?.length ? (
            <div style={{ display: "grid", gap: 16 }}>
              {reviewData.reviews.map((review: any) => (
                <article key={review._id} style={{ padding: 16, border: "1px solid #e2e8f0", borderRadius: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                    <strong>{review.user?.name || "Khách hàng"}</strong>
                    <span>{new Date(review.createdAt).toLocaleDateString("vi-VN")}</span>
                  </div>
                  <Rate disabled value={review.rating} style={{ fontSize: 16, margin: "6px 0" }} />
                  <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{review.comment}</p>
                </article>
              ))}
            </div>
          ) : (
            <Empty description="Sản phẩm chưa có bình luận. Hãy là người đầu tiên đánh giá sau khi mua." />
          )}
        </section>

      </div>

    </main>
  );
};

export default ProductDetail;
