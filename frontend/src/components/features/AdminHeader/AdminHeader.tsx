import { Dropdown } from "antd";
import { FaUserCircle } from "react-icons/fa";
import { IoHomeOutline, IoChevronDown } from "react-icons/io5";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useStoreContext } from "../../../context/MyContext";
import styles from "./AdminHeader.module.scss";

const AdminHeader = () => {
  const { user, setUser } = useStoreContext();
  const location = useLocation();
  const navigate = useNavigate();

  const pageTitle = location.pathname.startsWith("/admin/invoice")
    ? "Quản lý đơn hàng"
    : location.pathname.startsWith("/admin/laptop")
    ? "Quản lý laptop"
    : "Tổng quan hệ thống";

  const handleSignOut = () => {
    localStorage.removeItem("TOKEN");
    setUser(null);
    navigate("/login");
  };

  const items = [
    {
      key: "website",
      label: "Về website",
      onClick: () => navigate("/"),
    },
    {
      key: "logout",
      label: "Đăng xuất",
      danger: true,
      onClick: handleSignOut,
    },
  ];

  return (
    <header className={styles.header}>
      <div className={styles.breadcrumb}>
        <Link to="/" className={styles.homeLink}>
          <IoHomeOutline size={20} />
          <span>Trang chủ</span>
        </Link>

        <span className={styles.separator}>/</span>

        <strong>{pageTitle}</strong>
      </div>

      <Dropdown menu={{ items }} trigger={["click"]}>
        <button
          type="button"
          className={styles.account}
        >
          <span className={styles.avatar}>
            <FaUserCircle size={25} />
          </span>

          <span className={styles.accountInfo}>
            <strong>{user?.name || "Admin"}</strong>
            <small>Quản trị viên</small>
          </span>

          <IoChevronDown className={styles.arrow} />
        </button>
      </Dropdown>
    </header>
  );
};

export default AdminHeader;
