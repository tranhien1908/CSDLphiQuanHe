import { useLocation, useNavigate, useParams } from "react-router-dom";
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
    <div className="pb-5">
      <div className="container-fluid mb-5 hero-header shop-hero">
        <div className="container py-5">
          <div className="row g-5 align-items-center">
            <div className="col-md-12 col-lg-7">
              <h4 className="mb-3 text-secondary">
                NEXA LAPTOP
              </h4>

              <h1 className="mb-4 display-3 text-primary">
                Laptop cho thế hệ mới
              </h1>

              <p
                style={{
                  color: "#e2e8f0",
                  fontSize: "18px",
                  lineHeight: 1.7,
                  maxWidth: "520px"
                }}
              >
                Khám phá laptop dành cho học tập, công việc,
                thiết kế và giải trí.
              </p>

              <a
                href="#san-pham"
                className="btn btn-primary px-4 py-3 mt-3"
                style={{ borderRadius: "12px" }}
              >
                Khám phá sản phẩm
              </a>
            </div>
            <div className="col-md-12 col-lg-5">
              <div
                id="carouselId"
                className="carousel slide position-relative"
                data-bs-ride="carousel"
              >
                <div className="carousel-inner" role="listbox">
                  <div className="carousel-item active rounded">
                    <img
                      src="img/hero-img-1.jpg"
                      className="img-fluid w-100 h-100 bg-secondary rounded"
                      alt="First slide"
                    />
                  </div>
                  <div className="carousel-item rounded">
                    <img
                      src="img/hero-img-2.jpg"
                      className="img-fluid w-100 h-100 rounded"
                      alt="Second slide"
                    />
                    <a href="#" className="btn px-4 py-2 text-white rounded">
                      Vegetables
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="container-fluid fruite shop-products">
        <div className="container">
          <div className="tab-class text-center">
            <div className="row g-4">
              <div className="col-lg-4 text-start">
                <h1>Laptop nổi bật</h1>
              </div>
              <div className="col-lg-8 text-end">
                <ul className="nav nav-pills d-inline-flex text-center mb-5">
                  <li className="nav-item" style={{ cursor: "pointer" }}>
                    <a
                      className={` d-flex m-2 py-2 bg-light rounded-pill ${
                        !brand ? `active` : ""
                      }`}
                      data-bs-toggle="pill"
                      onClick={() => navigate(`/`)}
                    >
                      <span className="text-dark" style={{ width: "130px" }}>
                        Tất cả
                      </span>
                    </a>
                  </li>
                  {brands?.map((item: any, index: number) => (
                    <li
                      key={index}
                      className="nav-item"
                      style={{ cursor: "pointer" }}
                    >
                      <a
                        className={`d-flex py-2 m-2 bg-light rounded-pill ${
                          brand == item?.key ? "active" : ""
                        }`}
                        data-bs-toggle="pill"
                        onClick={() => navigate(`/?brand=${item?.key}`)}
                      >
                        <span className="text-dark" style={{ width: "130px" }}>
                          {item?.name}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="tab-content">
              <TabContent></TabContent>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
