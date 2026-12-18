import { useLocation, useNavigate } from "react-router-dom";
import { useStoreContext } from "../context/MyContext";
import TabContent from "../components/features/TabContent";
import { Input } from "antd";

const Shop = () => {
  const { options } = useStoreContext();
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);

  const changeFilter = (key: string, value: string) => {
    const next = new URLSearchParams(location.search);
    if (key !== "page") next.delete("page");

    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }

    navigate(`/shop${next.toString() ? `?${next.toString()}` : ""}`);
  };

  return (
    <div
      className="container"
      style={{ marginTop: 110, marginBottom: 80 }}
    >
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontWeight: 800, color: "#0f172a" }}>
          Khám phá laptop
        </h1>
        <p style={{ color: "#64748b" }}>
          Tìm laptop phù hợp với nhu cầu và ngân sách của bạn.
        </p>
      </div>

      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: 16,
          padding: 24,
          marginBottom: 28,
          boxShadow: "0 4px 16px rgba(15,23,42,0.06)"
        }}
      >
        <h4 style={{ fontWeight: 700, marginBottom: 20 }}>
          Bộ lọc sản phẩm
        </h4>

        <div className="row g-3">

          <div className="col-12 col-md-6 col-lg-4">
            <label className="form-label">Tìm theo tên</label>
            <Input.Search
              key={params.get("name") || "empty-search"}
              allowClear
              placeholder="Ví dụ: Lenovo Legion"
              defaultValue={params.get("name") || ""}
              onSearch={(value) => changeFilter("name", value.trim())}
            />
          </div>

          <div className="col-12 col-md-6 col-lg-3">
            <label className="form-label">Hãng laptop</label>
            <select
              className="form-select"
              value={params.get("brand") || ""}
              onChange={(e) => changeFilter("brand", e.target.value)}
            >
              <option value="">Tất cả hãng</option>

              {options?.brands?.map((brand: any) => (
                <option key={brand.key} value={brand.key}>
                  {brand.name}
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-6 col-lg-3">
            <label className="form-label">Tình trạng hàng</label>
            <select
              className="form-select"
              value={params.get("inStock") || ""}
              onChange={(e) => changeFilter("inStock", e.target.value)}
            >
              <option value="">Tất cả sản phẩm</option>
              <option value="true">Còn hàng</option>
              <option value="false">Hết hàng</option>
            </select>
          </div>

          <div className="col-12 col-md-6 col-lg-3">
            <label className="form-label">CPU</label>
            <select
              className="form-select"
              value={params.get("processor") || ""}
              onChange={(e) => changeFilter("processor", e.target.value)}
            >
              <option value="">Tất cả CPU</option>

              {options?.processors?.map((cpu: any) => (
                <option key={cpu.key} value={cpu.key}>
                  {cpu.name}
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-6 col-lg-3">
            <label className="form-label">RAM</label>
            <select
              className="form-select"
              value={params.get("ram") || ""}
              onChange={(e) => changeFilter("ram", e.target.value)}
            >
              <option value="">Tất cả RAM</option>

              {options?.ram?.map((ram: any) => (
                <option key={ram.key} value={ram.key}>
                  {ram.name}
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-6 col-lg-3">
            <label className="form-label">Khoảng giá</label>
            <select
              className="form-select"
              value={params.get("range") || ""}
              onChange={(e) => changeFilter("range", e.target.value)}
            >
              <option value="">Tất cả mức giá</option>
              <option value="under15">Dưới 15 triệu</option>
              <option value="15to25">15 - 25 triệu</option>
              <option value="25to35">25 - 35 triệu</option>
              <option value="over35">Trên 35 triệu</option>
            </select>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label">Sắp xếp</label>
            <select
              className="form-select"
              value={params.get("sort") || ""}
              onChange={(e) => changeFilter("sort", e.target.value)}
            >
              <option value="">Mặc định</option>
              <option value="price_asc">Giá thấp đến cao</option>
              <option value="price_desc">Giá cao đến thấp</option>
              <option value="newest">Mới nhất</option>
            </select>
          </div>

          <div className="col-12 col-md-6 d-flex align-items-end">
            <button
              className="btn btn-outline-primary"
              onClick={() => navigate("/shop")}
            >
              Xóa bộ lọc
            </button>
          </div>

        </div>
      </div>

      <TabContent />
    </div>
  );
};

export default Shop;
