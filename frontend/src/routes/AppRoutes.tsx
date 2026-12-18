// src/App.tsx
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import MainLayout from "../components/layouts/MainLayout";
import Home from "../pages/Home";
import NotFound from "../pages/NotFound";
import AdminLayout from "../components/layouts/AdminLayout";
import ManageLaptop from "../pages/admin/ManageLaptop/ManageLaptop";
import LoginForm from "../pages/admin/Login/Login";
import RoleBaseLayout from "../components/layouts/RoleBaseLayout";
import ManageInvoice from "../pages/admin/ManageInvoice/ManageInvoice";
import ProductDetail from "../pages/customer/ProductDetail/ProductDetail";
import Login from "../pages/customer/Login/Login";
import SignUp from "../pages/customer/SignUp/SignUp";
import Cart from "../pages/customer/Cart/Cart";
import Shop from "../pages/Shop";
import Dashboard from "../pages/admin/Dashboard/Dashboard";

const AppRoutes = () => {
  return (
    <Router>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/laptop/:slug" element={<ProductDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route
            element={
              <RoleBaseLayout roles={["admin", "user"]} endpoint="/login" />
            }
          >
            <Route path="/cart" element={<Cart />} />
          </Route>
        </Route>
        <Route
          element={<RoleBaseLayout roles={["admin"]} endpoint="/login" />}
        >
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<Dashboard />} />
            <Route path="/admin/dashboard" element={<Dashboard />} />
            <Route path="/admin/laptop" element={<ManageLaptop />} />
            <Route path="/admin/invoice" element={<ManageInvoice />} />
          </Route>
        </Route>
        <Route path="/admin/login" element={<LoginForm />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
};

export default AppRoutes;
