import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useStoreContext } from "../../../context/MyContext";

const Header = () => {
  const { user, setUser, isChange } = useStoreContext();
  const [cart, setCart] = useState<any[]>([]);
  const [keyword, setKeyword] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user?.id) {
      setCart([]);
      return;
    }

    try {
      const stored = localStorage.getItem(`CART_${user.id}`);
      const parsed = stored ? JSON.parse(stored) : [];
      setCart(Array.isArray(parsed) ? parsed : []);
    } catch {
      setCart([]);
    }
  }, [user, isChange]);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const params = new URLSearchParams();

    if (keyword.trim()) {
      params.set("name", keyword.trim());
    }

    navigate(`/shop${params.toString() ? `?${params}` : ""}`);
    setMenuOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("TOKEN");
    setUser(null);
    setCart([]);
    setMenuOpen(false);
    navigate("/login");
  };

  return (
    <header className="nexa-header">
      <div className="nexa-header-inner">

        {/* Logo */}
        <Link
          to="/"
          className="nexa-brand"
          onClick={() => setMenuOpen(false)}
        >
          <span className="nexa-brand-icon">
            <i className="fa fa-laptop"></i>
          </span>

          <span className="nexa-brand-text">
            NEXA <strong>LAPTOP</strong>
          </span>
        </Link>

        {/* Nút mở menu trên điện thoại */}
        <button
          type="button"
          className="nexa-menu-toggle"
          aria-label="Mở hoặc đóng menu"
          aria-expanded={menuOpen}
          aria-controls="nexa-header-content"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <i className={menuOpen ? "fa fa-times" : "fa fa-bars"}></i>
        </button>

        <div
          id="nexa-header-content"
          className={`nexa-header-content ${menuOpen ? "is-open" : ""}`}
        >
          {/* Menu điều hướng */}
          <nav className="nexa-navigation">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `nexa-nav-link ${isActive ? "is-active" : ""}`
              }
              onClick={() => setMenuOpen(false)}
            >
              Trang chủ
            </NavLink>

            <NavLink
              to="/shop"
              className={({ isActive }) =>
                `nexa-nav-link ${isActive ? "is-active" : ""}`
              }
              onClick={() => setMenuOpen(false)}
            >
              Cửa hàng
            </NavLink>
          </nav>

          {/* Tìm kiếm */}
          <form
            className="nexa-search"
            onSubmit={handleSearch}
            role="search"
          >
            <i className="fa fa-search nexa-search-icon"></i>

            <input
              type="search"
              placeholder="Tìm kiếm laptop..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              aria-label="Tìm kiếm laptop"
            />

            <button type="submit" className="nexa-search-button">
              Tìm
            </button>
          </form>

          {/* Tài khoản */}
          <div className="nexa-account-area">

            {user?.role === "admin" && (
              <Link
                to="/admin/invoice"
                className="nexa-admin-button"
                onClick={() => setMenuOpen(false)}
              >
                <i className="fa fa-user-shield"></i>
                Quản trị
              </Link>
            )}  

            {!user ? (
              <>
                <Link to="/signup" className="nexa-signup">
                  Đăng ký
                </Link>

                <Link to="/login" className="nexa-login">
                  Đăng nhập
                </Link>
              </>
            ) : (
              <>
                {/* Giỏ hàng */}
                <Link
                  to="/cart"
                  className="nexa-cart"
                  aria-label={`Giỏ hàng, ${cart.length} sản phẩm`}
                  onClick={() => setMenuOpen(false)}
                >
                  <i className="fa fa-shopping-bag"></i>
                  <span className="nexa-cart-count">
                    {cart.length}
                  </span>
                </Link>

                {/* Menu tài khoản */}
                <details className="nexa-user-menu">
                  <summary className="nexa-user-trigger">
                    <span className="nexa-avatar">
                      <i className="fa fa-user"></i>
                    </span>

                    <span className="nexa-user-name">
                      {user.name}
                    </span>

                    <i className="fa fa-chevron-down nexa-chevron"></i>
                  </summary>

                  <div className="nexa-user-dropdown">
                    <div className="nexa-user-info">
                      <strong>{user.name}</strong>
                      <span>{user.email}</span>
                    </div>

                    <Link
                      to="/cart"
                      onClick={() => setMenuOpen(false)}
                    >
                      <i className="fa fa-shopping-bag"></i>
                      Giỏ hàng
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                    >
                      <i className="fa fa-sign-out-alt"></i>
                      Đăng xuất
                    </button>
                  </div>
                </details>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;