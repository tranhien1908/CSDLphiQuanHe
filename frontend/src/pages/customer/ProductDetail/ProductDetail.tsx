import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { laptopService } from "../../../core/services/laptop.service";
import { useStoreContext } from "../../../context/MyContext";
import { useEffect, useState } from "react";
import { message } from "antd";

const ProductDetail = () => {
  const { slug } = useParams();
  const { data } = useQuery({
    queryKey: ["laptop-detail", slug],
    queryFn: () => laptopService.getOneLaptop(slug),
  });
  const navigate = useNavigate();
  const { options, setIsChange, isChange, user } = useStoreContext();
  const [localData, setLocalData] = useState<any>([]);

  const laptop = data?.laptop;

  const getNamebyKeyOptions = (key: string, label: string) => {
    const data = options?.[label].find((item: any) => item.key === key);
    return data?.name;
  };

  useEffect(() => {
    const loadCart = () => {
      const storedCart = localStorage.getItem(`CART_${user?.id}`);
      setLocalData(storedCart ? JSON.parse(storedCart) : []);
    };

    loadCart();
  }, [user, isChange]);

  const addCart = () => {
    if (!user) {
      navigate("/login");
      return;
    }
    const oldItem = localData.find((i: any) => i?.id == laptop?._id);
    const otherItem = localData.filter((i: any) => i?.id != laptop?._id);
    if (oldItem) {
      localStorage.setItem(
        `CART_${user?.id}`,
        JSON.stringify([
          ...otherItem,
          { id: oldItem?.id, quantity: Number(oldItem?.quantity + 1) },
        ])
      );
    } else {
      localStorage.setItem(
        `CART_${user?.id}`,
        JSON.stringify([...localData, { id: laptop?._id, quantity: 1 }])
      );
    }
    message.success("Đã thêm sản phẩm vào giỏ hàng");
    setIsChange(!isChange);
  };

  return (
    <div>
      <div className="container-fluid page-header">
        <ol className="breadcrumb justify-content-center mb-0">
          <li className="breadcrumb-item">
            <a href="/">Trang chủ</a>
          </li>
          <li className="breadcrumb-item">
            <a href="#">Chi tiết sản phẩm</a>
          </li>
          <li className="breadcrumb-item active text-white">{laptop?.name}</li>
        </ol>
      </div>
      <div className="container-fluid mt-5">
        <div className="container">
          <div className="row g-4 mb-5">
            <div className="col-lg-8 col-xl-9" style={{ marginLeft: "10%" }}>
              <div className="row g-4">
                <div className="col-lg-6">
                  <div className="border rounded">
                    <a href="#">
                      <img
                        src="../img/image.jpg"
                        className="img-fluid rounded"
                        alt="Image"
                      />
                    </a>
                  </div>
                </div>
                <div className="col-lg-6">
                  <h4 className="fw-bold mb-3">{laptop?.name}</h4>
                  <p className="mb-3">
                    Hãng: {getNamebyKeyOptions(laptop?.brand, "brands")}
                  </p>
                  <h5 className="fw-bold mb-3">
                    {Number(laptop?.price).toLocaleString()} VND
                  </h5>
                  <div className="d-flex mb-4">
                    <i className="fa fa-star text-secondary"></i>
                    <i className="fa fa-star text-secondary"></i>
                    <i className="fa fa-star text-secondary"></i>
                    <i className="fa fa-star text-secondary"></i>
                    <i className="fa fa-star"></i>
                  </div>
                  <a
                    onClick={addCart}
                    className="btn border border-secondary rounded-pill px-4 py-2 mb-4 text-primary"
                  >
                    <i className="fa fa-shopping-bag me-2 text-primary"></i>{" "}
                    Thêm vào giỏ hàng
                  </a>
                </div>
                <div className="col-lg-12">
                  <nav>
                    <div className="nav nav-tabs mb-3">
                      <button
                        className="nav-link active border-white border-bottom-0"
                        type="button"
                        role="tab"
                        id="nav-about-tab"
                        data-bs-toggle="tab"
                        data-bs-target="#nav-about"
                        aria-controls="nav-about"
                        aria-selected="true"
                      >
                        Mô tả
                      </button>
                    </div>
                  </nav>
                  <div className="tab-content mb-5">
                    <div
                      className="tab-pane active"
                      id="nav-about"
                      role="tabpanel"
                      aria-labelledby="nav-about-tab"
                    >
                      <p>{laptop?.description}</p>
                      <div className="px-2">
                        <div className="row g-4">
                          <div className="col-6">
                            <div className="row bg-light align-items-center text-center justify-content-center py-2">
                              <div className="col-6">
                                <p className="mb-0">Trọng lượng</p>
                              </div>
                              <div className="col-6">
                                <p className="mb-0">
                                  {laptop?.specs?.weight} kg{" "}
                                </p>
                              </div>
                            </div>
                            <div className="row text-center align-items-center justify-content-center py-2">
                              <div className="col-6">
                                <p className="mb-0">Pin</p>
                              </div>
                              <div className="col-6">
                                <p className="mb-0">
                                  {getNamebyKeyOptions(
                                    laptop?.specs?.battery,
                                    "battery"
                                  )}
                                </p>
                              </div>
                            </div>
                            <div className="row bg-light text-center align-items-center justify-content-center py-2">
                              <div className="col-6">
                                <p className="mb-0">Bộ vi xử lý</p>
                              </div>
                              <div className="col-6">
                                <p className="mb-0">
                                  {" "}
                                  {getNamebyKeyOptions(
                                    laptop?.specs?.processor,
                                    "processors"
                                  )}
                                </p>
                              </div>
                            </div>
                            <div className="row text-center align-items-center justify-content-center py-2">
                              <div className="col-6">
                                <p className="mb-0">Ram</p>
                              </div>
                              <div className="col-6">
                                <p className="mb-0">
                                  {getNamebyKeyOptions(
                                    laptop?.specs?.ram,
                                    "ram"
                                  )}
                                </p>
                              </div>
                            </div>
                            <div className="row bg-light text-center align-items-center justify-content-center py-2">
                              <div className="col-6">
                                <p className="mb-0">Kích thước</p>
                              </div>
                              <div className="col-6">
                                <p className="mb-0">
                                  {" "}
                                  {getNamebyKeyOptions(
                                    laptop?.specs?.screen,
                                    "screenSizes"
                                  )}
                                </p>
                              </div>
                            </div>
                            <div className="row text-center align-items-center justify-content-center py-2">
                              <div className="col-6">
                                <p className="mb-0">Lưu trữ</p>
                              </div>
                              <div className="col-6">
                                <p className="mb-0">
                                  {getNamebyKeyOptions(
                                    laptop?.specs?.storage,
                                    "storage"
                                  )}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div
                      className="tab-pane"
                      id="nav-mission"
                      role="tabpanel"
                      aria-labelledby="nav-mission-tab"
                    >
                      {/* Reviews content */}
                    </div>
                    <div className="tab-pane" id="nav-vision" role="tabpanel">
                      {/* Vision content */}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
