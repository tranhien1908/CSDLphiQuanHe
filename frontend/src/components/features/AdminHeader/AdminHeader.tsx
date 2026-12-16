import { Breadcrumb, Dropdown } from "antd";
import { FaUserCircle } from "react-icons/fa";
import { IoHomeOutline } from "react-icons/io5";
import { useStoreContext } from "../../../context/MyContext";
import styles from "./AdminHeader.module.scss";
import { useLocation, useSearchParams } from "react-router-dom";

const AdminHeader = () => {
  const { user, setUser } = useStoreContext();
  const location = useLocation();
  const pathName = location.pathname.split("/").pop();

  const LIST = {
    invoice: "Quản lý hóa đơn",
    laptop: "Quản lý laptop",
  };

  const handleSignOut = () => {
    localStorage.removeItem("TOKEN");
    setUser(null);
  };

  const items: any = [
    {
      key: "1",
      label: "Đăng xuất",
      onClick: handleSignOut,
    },
  ];

  return (
    <div className={styles.header}>
      <Breadcrumb
        items={[
          {
            title: (
              <p>
                <IoHomeOutline size={20} />
              </p>
            ),
          },
          {
            title: <p>{LIST[pathName as "laptop" | "invoice"]}</p>,
          },
        ]}
      />
      <div className={styles.header_middle}>LAPTOP</div>
      <div className={styles.header_right}>
        <p>{user?.name}</p>
        <Dropdown menu={{ items }}>
          <FaUserCircle size={24} />
        </Dropdown>
      </div>
    </div>
  );
};

export default AdminHeader;
