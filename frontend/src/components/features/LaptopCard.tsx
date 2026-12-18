import { message } from "antd";
import { useStoreContext } from "../../context/MyContext";
import { useNavigate } from "react-router-dom";

type LaptopCardProps = {
  item: {
    _id: string;
    name: string;
    brand: string;
    price: number;
    quantity?: number;
    image?: string;
    specs?: {
      processor?: string;
      ram?: string;
      storage?: string;
      screen?: string;
    };
  };
};

type CartItem = {
  id: string;
  quantity: number;
};

const LaptopCard = ({ item }: LaptopCardProps) => {
  const { options, user, setIsChange } = useStoreContext();
  const navigate = useNavigate();

  const getOptionName = (
    key: string | undefined,
    category: string
  ) => {
    if (!key) return "Chưa cập nhật";

    const list = options?.[category];

    return Array.isArray(list)
      ? list.find((option: any) => option.key === key)?.name || key
      : key;
  };

  const brand = getOptionName(item.brand, "brands");

  const outOfStock =
    item.quantity != null && Number(item.quantity) <= 0;

  const addCart = () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (outOfStock) {
      message.warning("Sản phẩm đã hết hàng");
      return;
    }

    try {
      const cartKey = `CART_${user.id}`;
      const stored = localStorage.getItem(cartKey);
      const parsed = stored ? JSON.parse(stored) : [];

      const cart: CartItem[] = Array.isArray(parsed)
        ? parsed
        : [];

      const existing = cart.find(
        (entry) => entry.id === item._id
      );

      const currentQuantity = existing?.quantity || 0;

      if (
        item.quantity != null &&
        currentQuantity >= Number(item.quantity)
      ) {
        message.warning("Đã đạt số lượng tồn kho");
        return;
      }

      const nextCart = existing
        ? cart.map((entry) =>
            entry.id === item._id
              ? {
                  ...entry,
                  quantity: entry.quantity + 1
                }
              : entry
          )
        : [...cart, { id: item._id, quantity: 1 }];

      localStorage.setItem(
        cartKey,
        JSON.stringify(nextCart)
      );

      setIsChange((previous: boolean) => !previous);

      message.success("Đã thêm sản phẩm vào giỏ hàng");
    } catch {
      message.error("Không thể cập nhật giỏ hàng");
    }
  };

  return (
    <div className="col-12 col-sm-6 col-lg-4 col-xl-3">
      <article className="nexa-product-card">

        {/* Hình ảnh sản phẩm */}
        <div className="nexa-product-image">

          <button
            type="button"
            className="nexa-image-link"
            onClick={() => navigate(`/laptop/${item._id}`)}
            aria-label={`Xem ${item.name}`}
          >
            {item.image ? (
              <img
                src={item.image}
                alt={item.name}
                loading="lazy"
              />
            ) : (
              <span className="nexa-image-placeholder">
                <i className="fa fa-laptop"></i>
              </span>
            )}
          </button>

          {/* Nhãn thương hiệu */}
          <span className="nexa-brand-badge">
            {brand}
          </span>

        </div>

        {/* Nội dung sản phẩm */}
        <div className="nexa-product-body">

          {/* Trạng thái tồn kho */}
          <span
            className={`nexa-stock-badge ${
              item.quantity == null
                ? "stock-unknown"
                : outOfStock
                ? "stock-out"
                : "stock-in"
            }`}
          >
            <span className="nexa-stock-dot"></span>

            {item.quantity == null
              ? "Chưa cập nhật"
              : outOfStock
              ? "Hết hàng"
              : `Còn hàng · ${item.quantity}`}
          </span>

          {/* Tên laptop */}
          <h3 className="nexa-product-name">
            <button
              type="button"
              onClick={() =>
                navigate(`/laptop/${item._id}`)
              }
            >
              {item.name}
            </button>
          </h3>

          {/* Thông số */}
          <div className="nexa-product-specs">

            <span>
              <i className="fa fa-microchip"></i>
              {getOptionName(
                item.specs?.processor,
                "processors"
              )}
            </span>

            <span>
              <i className="fa fa-memory"></i>
              RAM {getOptionName(
                item.specs?.ram,
                "ram"
              )}
            </span>

            <span>
              <i className="fa fa-hdd"></i>
              {getOptionName(
                item.specs?.storage,
                "storage"
              )}
            </span>

          </div>

          {/* Giá */}
          <div className="nexa-product-price">
            {Number(item.price).toLocaleString("vi-VN")} ₫
          </div>

          {/* Các nút chức năng */}
          <div className="nexa-product-actions">

            <button
              type="button"
              className="nexa-detail-button"
              onClick={() =>
                navigate(`/laptop/${item._id}`)
              }
            >
              Chi tiết
            </button>

            <button
              type="button"
              className="nexa-cart-button"
              onClick={addCart}
              disabled={outOfStock}
            >
              <i className="fa fa-shopping-cart"></i>

              {outOfStock
                ? "Hết hàng"
                : "Thêm giỏ"}
            </button>

          </div>

        </div>

      </article>
    </div>
  );
};

export default LaptopCard;