import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { Empty, Spin, Alert, Pagination } from "antd";
import LaptopCard from "./LaptopCard";
import { laptopService } from "../../core/services/laptop.service";

const TabContent = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);

  const brand = params.get("brand");
  const name = params.get("name");
  const ram = params.get("ram");
  const processor = params.get("processor");
  const range = params.get("range");
  const sort = params.get("sort");
  const inStock = params.get("inStock");
  const page = Number(params.get("page") || 1);
  const minPrice = range === "under15" ? 0 : range === "15to25" ? 15000000 : range === "25to35" ? 25000001 : range === "over35" ? 35000001 : undefined;
  const maxPrice = range === "under15" ? 14999999 : range === "15to25" ? 25000000 : range === "25to35" ? 35000000 : undefined;
  const sortBy = sort?.startsWith("price") ? "price" : "createdAt";
  const sortOrder = sort === "price_asc" ? "asc" : "desc";

  const {
    data: laptopData,
    isLoading,
    isError
  } = useQuery({
    queryKey: ["laptop-data", brand, name, ram, processor, minPrice, maxPrice, sortBy, sortOrder, inStock, page],
    queryFn: () =>
      laptopService.getAllLaptop({ brand, name, ram, processor, minPrice, maxPrice, sortBy, sortOrder, inStock, page, limit: 12 })
  });

  if (isLoading) {
    return (
      <div className="text-center py-5">
        <Spin size="large" />
      </div>
    );
  }

  if (isError) {
    return (
      <Alert
        type="error"
        message="Không tải được sản phẩm"
        description="Kiểm tra backend và kết nối MongoDB."
      />
    );
  }

  const products: any[] = laptopData?.data || [];

  return (
    <div>
      <div
        style={{
          marginBottom: 20,
          color: "#64748b",
          fontWeight: 600
        }}
      >
        Tìm thấy {laptopData?.pagination?.total || 0} sản phẩm
      </div>

      {products.length === 0 ? (
        <Empty description="Không tìm thấy laptop phù hợp" />
      ) : (
        <div className="row g-4">
          {products.map((item) => (
            <LaptopCard key={item._id} item={item} />
          ))}
        </div>
      )}
      {laptopData?.pagination?.total > 12 && (
        <div className="d-flex justify-content-center mt-4">
          <Pagination
            current={page}
            pageSize={12}
            total={laptopData.pagination.total}
            showSizeChanger={false}
            onChange={(nextPage) => {
              const next = new URLSearchParams(location.search);
              next.set("page", String(nextPage));
              navigate(`/shop?${next.toString()}`);
            }}
          />
        </div>
      )}
    </div>
  );
};

export default TabContent;
