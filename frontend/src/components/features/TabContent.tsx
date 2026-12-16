import { useQuery } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import { Empty, Spin, Alert } from "antd";
import LaptopCard from "./LaptopCard";
import { laptopService } from "../../core/services/laptop.service";

const TabContent = () => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);

  const brand = params.get("brand");
  const name = params.get("name");
  const ram = params.get("ram");
  const processor = params.get("processor");
  const range = params.get("range");
  const sort = params.get("sort");

  const {
    data: laptopData,
    isLoading,
    isError
  } = useQuery({
    queryKey: ["laptop-data", brand, name],
    queryFn: () =>
      laptopService.getAllLaptop({ brand, name })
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

  let products: any[] = Array.isArray(laptopData)
    ? [...laptopData]
    : [];

  // Lọc RAM
  if (ram) {
    products = products.filter(
      (item) => item.specs?.ram === ram
    );
  }

  // Lọc CPU
  if (processor) {
    products = products.filter(
      (item) => item.specs?.processor === processor
    );
  }

  // Lọc giá
  if (range) {
    products = products.filter((item) => {
      const price = Number(item.price);

      switch (range) {
        case "under15":
          return price < 15000000;

        case "15to25":
          return price >= 15000000 && price <= 25000000;

        case "25to35":
          return price > 25000000 && price <= 35000000;

        case "over35":
          return price > 35000000;

        default:
          return true;
      }
    });
  }

  // Sắp xếp giá tăng dần
  if (sort === "price_asc") {
    products.sort((a, b) => Number(a.price) - Number(b.price));
  }

  // Sắp xếp giá giảm dần
  if (sort === "price_desc") {
    products.sort((a, b) => Number(b.price) - Number(a.price));
  }

  // Sắp xếp mới nhất
  if (sort === "newest") {
    products.sort(
      (a, b) =>
        (Date.parse(b.createdAt) || 0) -
        (Date.parse(a.createdAt) || 0)
    );
  }

  return (
    <div>
      <div
        style={{
          marginBottom: 20,
          color: "#64748b",
          fontWeight: 600
        }}
      >
        Tìm thấy {products.length} sản phẩm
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
    </div>
  );
};

export default TabContent;