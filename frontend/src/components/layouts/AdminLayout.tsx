import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { ConfigProvider, Menu } from "antd";
import { MdLaptopChromebook, MdDashboard } from "react-icons/md";
import { LiaFileInvoiceDollarSolid } from "react-icons/lia";
import { FaLaptop } from "react-icons/fa";

import styles from "./AdminLayout.module.scss";
import AdminHeader from "../features/AdminHeader/AdminHeader";

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const selectedKey = location.pathname.startsWith("/admin/laptop")
    ? "laptop"
    : location.pathname.startsWith("/admin/invoice")
    ? "invoice"
    : "dashboard";

  const items = [
    {
      key: "dashboard",
      icon: <MdDashboard />,
      label: "Tổng quan",
    },
    {
      key: "invoice",
      icon: <LiaFileInvoiceDollarSolid />,
      label: "Quản lý đơn hàng",
    },
    {
      key: "laptop",
      icon: <MdLaptopChromebook />,
      label: "Quản lý laptop",
    },
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    if (key === "dashboard") navigate("/admin/dashboard");
    if (key === "invoice") navigate("/admin/invoice");
    if (key === "laptop") navigate("/admin/laptop");
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#2563eb",
          borderRadius: 10,
        },
      }}
    >
      <div className={styles.layout}>
        <aside className={styles.sider_bar}>
          <div className={styles.brand}>
            <span className={styles.brandIcon}>
              <FaLaptop />
            </span>

            <div className={styles.brandText}>
              <strong>NEXA</strong>
              <span>ADMIN</span>
            </div>
          </div>

          <div className={styles.menuLabel}>
            QUẢN TRỊ HỆ THỐNG
          </div>

          <Menu
            mode="inline"
            theme="dark"
            selectedKeys={[selectedKey]}
            items={items}
            onClick={handleMenuClick}
            className={styles.menu}
          />

          <button
            type="button"
            className={styles.websiteButton}
            onClick={() => navigate("/")}
          >
            ← Về website
          </button>
        </aside>

        <div className={styles.content_right}>
          <AdminHeader />

          <main className={styles.main}>
            <Outlet />
          </main>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default AdminLayout;
