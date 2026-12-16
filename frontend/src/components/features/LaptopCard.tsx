import { Image, message } from "antd";
import { useStoreContext } from "../../context/MyContext";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const LaptopCard = ({ item }: any) => {
  const { options } = useStoreContext();
  const { user, setIsChange, isChange } = useStoreContext();
  const [localData, setLocalData] = useState<any>([]);
  const navigate = useNavigate();
  const getNamebyKeyOptions = (key: string, label: string) => {
    const data = options?.[label].find((item: any) => item.key === key);
    return data?.name;
  };

  useEffect(() => {
    const loadCart = () => {
      const storedCart = localStorage.getItem(`CART_${user?.id}`);
      setLocalData(storedCart ? JSON.parse(storedCart) : []);
    };

    loadCart();
  }, [user, isChange]);

  const addCart = () => {
  if (item.quantity != null && Number(item.quantity) <= 0) {
    message.warning("Sản phẩm đã hết hàng");
    return;
  }
    const oldItem = localData.find((i: any) => i?.id == item?._id);
    const otherItem = localData.filter((i: any) => i?.id != item?._id);
    if (oldItem) {
      localStorage.setItem(
        `CART_${user?.id}`,
        JSON.stringify([
          ...otherItem,
          { id: oldItem?.id, quantity: Number(oldItem?.quantity + 1) },
        ])
      );
    } else {
      localStorage.setItem(
        `CART_${user?.id}`,
        JSON.stringify([...localData, { id: item?._id, quantity: 1 }])
      );
    }
    message.success("Đã thêm sản phẩm vào giỏ hàng");
    setIsChange(!isChange);
  };

  return (
    <div className="col-md-6 col-lg-4 col-xl-3">
      <div
        className="rounded position-relative fruite-item laptop-card"
        style={{ height: 420 }}
      >
        <div className="fruite-img">
          <Image
            src={item?.image}
            height={200}
            preview={false}
            alt={item?.name}
          />
        </div>
        <div
          className="text-white bg-secondary px-3 py-1 rounded position-absolute"
          style={{ top: "10px", left: "10px" }}
        >
          {getNamebyKeyOptions(item?.brand, "brands")}
        </div>
        <div
          className="p-4 border border-secondary border-top-0 rounded-bottom d-flex flex-column justify-content-between"
          style={{ height: 220, padding: "20px" }}
        >
          <div className="d-flex flex-column justify-content-between h-100">
            <div>
              <h4
                style={{
                  fontSize: "17px",
                  fontWeight: 700,
                  color: "#0f172a"
                }}
              >
                {item?.name}
              </h4>

              <span
                style={{
                  display: "inline-block",
                  padding: "4px 10px",
                  borderRadius: "20px",
                  fontSize: "12px",
                  fontWeight: 600,
                  background:
                    item.quantity == null
                      ? "#f1f5f9"
                      : item.quantity > 0
                      ? "#dcfce7"
                      : "#fee2e2",
                  color:
                    item.quantity == null
                      ? "#64748b"
                      : item.quantity > 0
                      ? "#15803d"
                      : "#b91c1c"
                }}
              >
                {item.quantity == null
                  ? "Chưa cập nhật tồn kho"
                  : item.quantity > 0
                  ? `Còn hàng · ${item.quantity}`
                  : "Hết hàng"}
              </span>
            </div>
            <p
              style={{
                color: "#2563eb",
                fontSize: "20px",
                fontWeight: 700
              }}
            >
              {Number(item?.price).toLocaleString()} VND
            </p>
          </div>

          <div className="d-flex justify-content-between">
            <p
              className="mb-0 d-flex align-items-center"
              style={{ cursor: "pointer", fontSize: "12px", color: "blue" }}
              onClick={() => navigate(`/laptop/${item?._id}`)}
            >
              Xem chi tiết
            </p>
            <p
              onClick={addCart}
              className="btn border border-secondary rounded-pill px-3 text-primary mb-0"
            >
              <i className="fa fa-shopping-bag me-2 text-primary"></i>
              Thêm giỏ hàng
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LaptopCard;
