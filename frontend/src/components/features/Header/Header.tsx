import { Button, Input } from "antd";
import { useStoreContext } from "../../../context/MyContext";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Search from "antd/es/input/Search";

const Header = () => {
  const { user, setUser, isChange, setIsChange } = useStoreContext();
  const [cart, setCart] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const loadCart = () => {
      const cartLocal = localStorage.getItem(`CART_${user?.id}`) || "";
      setCart(cartLocal ? JSON.parse(cartLocal) : []);
    };

    loadCart();
  }, [isChange, user]);

  return (
    <div className="container-fluid fixed-top shop-header">
      {/* Navbar */}
      <div className="container px-0">
        <nav className="navbar navbar-light bg-white navbar-expand-xl">
          <a href="/" className="navbar-brand">
            <h1 className="text-primary display-6">NEXA LAPTOP</h1>
          </a>
          <button
            className="navbar-toggler py-2 px-3"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarCollapse"
          >
            <span className="fa fa-bars text-primary"></span>
          </button>
          <div
            className="collapse navbar-collapse bg-white"
            id="navbarCollapse"
          >
            <div className="navbar-nav mx-auto">
              <a href="/" className="nav-item nav-link active">
                Trang chủ
              </a>
              <a href="/shop" className="nav-item nav-link">
                Cửa hàng
              </a>

              <a href="#" className="nav-item nav-link">
                Liên hệ
              </a>
            </div>
            <div className="d-flex m-3 me-0">
              <div className="mt-1 mx-5">
                <Search
                  onSearch={(value) =>
                    navigate(`/shop?name=${encodeURIComponent(value)}`)
                  }
                  placeholder="Tìm kiếm"
                  size="large"
                />
              </div>
              {!user ? (
                <>
                  <Button
                    size="large"
                    shape="round"
                    onClick={() => navigate("/signup")}
                  >
                    Đăng ký
                  </Button>
                  <Button
                    style={{ marginLeft: 8 }}
                    shape="round"
                    type="primary"
                    size="large"
                    onClick={() => navigate("/login")}
                  >
                    Đăng nhập
                  </Button>
                </>
              ) : (
                <>
                  <a href="/cart" className="position-relative me-4 my-auto">
                    <i className="fa fa-shopping-bag fa-2x"></i>
                    <span
                      className="position-absolute bg-secondary rounded-circle d-flex align-items-center justify-content-center text-dark px-1"
                      style={{
                        top: "-5px",
                        left: "15px",
                        height: "20px",
                        minWidth: "20px",
                      }}
                    >
                      {cart?.length}
                    </span>
                  </a>

                  <div className="nav-item dropdown d-flex">
                    <div
                      className="d-flex"
                      style={{
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <p style={{ height: 24, marginBottom: 0 }}>
                        {user?.name}
                      </p>
                      <a href="#" className="my-auto">
                        <i className="fas fa-user fa-2x"></i>
                      </a>
                    </div>
                    <div className="dropdown-menu m-0 bg-secondary rounded-0">
                      <a href="#" className="dropdown-item">
                        Cài đặt
                      </a>
                      <a
                        href="/login"
                        onClick={() => {
                          setUser(null), localStorage.removeItem("TOKEN");
                        }}
                        className="dropdown-item"
                      >
                        Đăng xuất
                      </a>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
};

export default Header;
