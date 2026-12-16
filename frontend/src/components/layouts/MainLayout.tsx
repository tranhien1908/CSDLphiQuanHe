import { Outlet } from "react-router-dom";
import Header from "../features/Header/Header";
import { ConfigProvider } from "antd";
import Footer from "../features/Footer/Footer";
import { colorGreen } from "../../core/config/constant";
// import Header from "../components/Header";

const MainLayout = () => {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: colorGreen, // Màu primary của ứng dụng
        },
      }}
    >
      <div>
        <Header />
        <main>
          <Outlet />
        </main>
        <Footer />
      </div>
    </ConfigProvider>
  );
};

export default MainLayout;
