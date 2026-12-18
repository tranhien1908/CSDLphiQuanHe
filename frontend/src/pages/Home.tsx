import { useLocation, useNavigate } from "react-router-dom";
import TabContent from "../components/features/TabContent";
import { useStoreContext } from "../context/MyContext";

const Home = () => {
  const { options } = useStoreContext();
  const brands = options?.brands;
  const navigate = useNavigate();
  const location = useLocation();

  const queryParams = new URLSearchParams(location.search);
  const brand = queryParams.get("brand");

  return (
    <div className="home-page">
      {/* Banner trang chủ */}
      <section className="shop-hero">
        <div className="container">
          <div className="row align-items-center g-4">

            {/* Nội dung banner */}
            <div className="col-12 col-lg-7">
              <div className="hero-label">
                NEXA LAPTOP STORE
              </div>

              <h1 className="hero-title">
                Laptop hiệu năng cao
                <span>Cho mọi nhu cầu</span>
              </h1>

              <p className="hero-description">
                Khám phá những dòng laptop dành cho sinh viên,
                văn phòng, thiết kế đồ họa và gaming.
                Lựa chọn cấu hình phù hợp với bạn.
              </p>

              <div className="hero-actions">
                <a
                  href="#san-pham"
                  className="hero-button"
                >
                  Khám phá sản phẩm →
                </a>

                <button
                  type="button"
                  className="hero-outline-button"
                  onClick={() => navigate("/shop")}
                >
                  Xem cửa hàng
                </button>
              </div>
            </div>

            {/* Hình ảnh banner */}
            <div className="col-12 col-lg-5">
              <div className="hero-image-wrap">
                <img
                  src="/img/hero-img-1.jpg"
                  className="hero-image"
                  alt="Laptop NEXA"
                />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Các thông tin giới thiệu */}
      <section className="shop-benefits">
        <div className="container">
          <div className="row g-3">

            <div className="col-6 col-lg-3">
              <div className="benefit-card">
                <span className="benefit-icon">
                  <i className="fa fa-laptop"></i>
                </span>
                <div>
                  <h4>Laptop đa dạng</h4>
                  <p>Nhiều hãng lựa chọn</p>
                </div>
              </div>
            </div>

            <div className="col-6 col-lg-3">
              <div className="benefit-card">
                <span className="benefit-icon">
                  <i className="fa fa-microchip"></i>
                </span>
                <div>
                  <h4>Cấu hình tốt</h4>
                  <p>Học tập và làm việc</p>
                </div>
              </div>
            </div>

            <div className="col-6 col-lg-3">
              <div className="benefit-card">
                <span className="benefit-icon">
                  <i className="fa fa-tags"></i>
                </span>
                <div>
                  <h4>Giá đa dạng</h4>
                  <p>Nhiều phân khúc</p>
                </div>
              </div>
            </div>

            <div className="col-6 col-lg-3">
              <div className="benefit-card">
                <span className="benefit-icon">
                  <i className="fa fa-shopping-bag"></i>
                </span>
                <div>
                  <h4>Mua sắm dễ dàng</h4>
                  <p>Thêm vào giỏ hàng</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Danh sách laptop */}
      <section
        id="san-pham"
        className="home-products"
      >
        <div className="container">

          <div className="products-heading">
            <div>
              <span className="section-label">
                SẢN PHẨM
              </span>

              <h2>Laptop nổi bật</h2>

              <p>
                Khám phá laptop theo từng thương hiệu.
              </p>
            </div>

            <button
              type="button"
              className="view-all-button"
              onClick={() => navigate("/shop")}
            >
              Xem tất cả →
            </button>
          </div>

          {/* Bộ lọc hãng */}
          <div className="brand-filters">

            <button
              type="button"
              className={`brand-filter ${
                !brand ? "selected" : ""
              }`}
              onClick={() => navigate("/")}
            >
              Tất cả
            </button>

            {brands?.map((item: any) => (
              <button
                type="button"
                key={item.key}
                className={`brand-filter ${
                  brand === item.key ? "selected" : ""
                }`}
                onClick={() =>
                  navigate(`/?brand=${encodeURIComponent(item.key)}`)
                }
              >
                {item.name}
              </button>
            ))}

          </div>

          {/* Component hiển thị sản phẩm */}
          <TabContent />

        </div>
      </section>
    </div>
  );
};

export default Home;