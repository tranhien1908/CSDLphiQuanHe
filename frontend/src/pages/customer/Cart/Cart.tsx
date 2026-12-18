import { Button, Image, InputNumber, message, Table } from "antd";
import { useStoreContext } from "../../../context/MyContext";
import styles from "./Cart.module.scss";
import { useMutation, useQuery } from "@tanstack/react-query";
import { laptopService } from "../../../core/services/laptop.service";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { invoiceService } from "../../../core/services/invoice.service";
import FormBuy from "../FormBuy/FormBuy";
import InvoiceList from "./InvoiceList";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import StripePaymentForm from "../StripePaymentForm";

const stripePromise = import.meta.env.VITE_STRIPE_PUBLIC_KEY
  ? loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY)
  : null;

type CartItem = {
  id: string;
  quantity: number;
};

const Cart = () => {
  const { user, isChange, setIsChange } = useStoreContext();
  const navigate = useNavigate();

  const [localData, setLocalData] = useState<CartItem[]>([]);
  const [visible, setVisible] = useState(false);
  const [invoiceData, setInvoiceData] = useState<any>(null);

  const { data: laptops, isLoading } = useQuery({
    queryKey: ["laptops"],
    queryFn: () => laptopService.getAllLaptop({}),
  });

  const { data: invoices, refetch } = useQuery({
    queryKey: ["invoices", user?.id],
    queryFn: () =>
      invoiceService.getAllInvoices({ userId: user?.id }),
    enabled: Boolean(user?.id),
  });

  // Đọc giỏ hàng của tài khoản hiện tại
  useEffect(() => {
    if (!user?.id) {
      setLocalData([]);
      return;
    }

    try {
      const stored = localStorage.getItem(`CART_${user.id}`);
      const parsed = stored ? JSON.parse(stored) : [];

      setLocalData(Array.isArray(parsed) ? parsed : []);
    } catch {
      setLocalData([]);
    }
  }, [user, isChange]);

  // Ghép giỏ hàng với thông tin sản phẩm
  const filteredProducts = localData
    .map((entry) => {
      const product = laptops?.find(
        (p: any) => p._id === entry.id
      );

      return product
        ? { ...product, selectedQuantity: entry.quantity }
        : null;
    })
    .filter((product) => product !== null);

  const totalPrice = filteredProducts.reduce(
    (total, product) =>
      total + Number(product.price) * product.selectedQuantity,
    0
  );

  const formatPrice = (price: number) =>
    Number(price).toLocaleString("vi-VN") + " ₫";

  // Lưu thay đổi giỏ hàng
  const saveCart = (items: CartItem[]) => {
    if (!user?.id) return;

    try {
      localStorage.setItem(
        `CART_${user.id}`,
        JSON.stringify(items)
      );

      setLocalData(items);
      setIsChange(!isChange);
    } catch {
      message.error("Không thể lưu giỏ hàng");
    }
  };

  const handleRemove = (id: string) => {
    saveCart(localData.filter((item) => item.id !== id));
    message.success("Đã xóa sản phẩm khỏi giỏ hàng");
  };

  const handleQuantity = (id: string, quantity: number) => {
    if (!Number.isInteger(quantity) || quantity < 1) return;

    const product = laptops?.find(
      (p: any) => p._id === id
    );

    if (
      product?.quantity != null &&
      quantity > Number(product.quantity)
    ) {
      message.warning("Số lượng vượt quá tồn kho");
      return;
    }

    saveCart(
      localData.map((item) =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  // Tạo hóa đơn
  const { mutate: createInvoiceMutate, isPending } = useMutation({
    mutationFn: invoiceService.createInvoice,

    onSuccess: (res) => {
      message.success("Đơn hàng đã được tạo");
      localStorage.removeItem(`CART_${user?.id}`);
      setLocalData([]);
      setInvoiceData(res);
      setVisible(false);
      setIsChange(!isChange);
      refetch();
    },

    onError: () => {
      message.error("Không thể tạo đơn hàng");
    },
  });

  const onSubmit = (values: any) => {
    if (!user?.id || !localData.length) return;

    const items = localData.map((item) => ({
      laptop: item.id,
      quantity: item.quantity,
    }));

    createInvoiceMutate({
      ...values,
      userId: user.id,
      items,
    });
  };

  // Giữ luồng xử lý sau thanh toán của dự án
  const handlePaymentSuccess = async (invoiceId: string) => {
    try {
      await invoiceService.updateInvoice({
        id: invoiceId,
        status: "paid",
      });

      setInvoiceData(null);
      setIsChange(!isChange);
      refetch();

      message.success("Đã cập nhật trạng thái đơn hàng");
    } catch {
      message.error("Không thể cập nhật đơn hàng");
    }
  };

  const columns = [
    {
      title: "Sản phẩm",
      key: "product",
      render: (_: unknown, item: any) => (
        <div className={styles.product}>
          <div className={styles.productImage}>
            <Image
              src={item.image}
              alt={item.name}
              preview={false}
              width={76}
              height={64}
            />
          </div>

          <button
            type="button"
            className={styles.productName}
            onClick={() => navigate(`/laptop/${item._id}`)}
          >
            {item.name}
          </button>
        </div>
      ),
    },

    {
      title: "Đơn giá",
      dataIndex: "price",
      key: "price",
      render: (price: number) => formatPrice(price),
    },

    {
      title: "Số lượng",
      key: "quantity",
      render: (_: unknown, item: any) => (
        <InputNumber
          min={1}
          max={item.quantity ?? undefined}
          value={item.selectedQuantity}
          onChange={(value) => {
            if (value != null) {
              handleQuantity(item._id, Number(value));
            }
          }}
        />
      ),
    },

    {
      title: "Thành tiền",
      key: "total",
      render: (_: unknown, item: any) => (
        <strong className={styles.amount}>
          {formatPrice(item.price * item.selectedQuantity)}
        </strong>
      ),
    },

    {
      title: "",
      key: "remove",
      render: (_: unknown, item: any) => (
        <Button
          danger
          type="text"
          onClick={() => handleRemove(item._id)}
        >
          Xóa
        </Button>
      ),
    },
  ];

  return (
    <main className={styles.layout}>
      <div className={styles.wrapper}>
        <div className={styles.heading}>
          <span className={styles.label}>NEXA LAPTOP</span>
          <h1>Giỏ hàng của bạn</h1>
          <p>Kiểm tra sản phẩm trước khi thanh toán.</p>
        </div>

        <FormBuy
          filteredProducts={filteredProducts}
          datas={filteredProducts}
          localData={localData}
          visible={visible}
          onSubmit={onSubmit}
          onCancel={setVisible}
          title="XÁC NHẬN MUA"
        />

        <div className={styles.container}>
          <section className={styles.left}>
            <h2>Sản phẩm đã chọn</h2>

            <div className={styles.tableWrap}>
              <Table
                rowKey="_id"
                columns={columns}
                dataSource={filteredProducts}
                pagination={false}
                loading={isLoading}
                locale={{ emptyText: "Giỏ hàng đang trống" }}
              />
            </div>

            <div className={styles.continueShopping}>
              <Button onClick={() => navigate("/shop")}>
                ← Tiếp tục mua hàng
              </Button>
            </div>
          </section>

          <aside className={styles.right}>
            <div className={styles.right_top}>
              <h2>Thông tin đơn hàng</h2>

              <p>
                <span>Số sản phẩm</span>
                <strong>
                  {filteredProducts.reduce(
                    (sum, p) => sum + p.selectedQuantity,
                    0
                  )}
                </strong>
              </p>

              <p>
                <span>Tạm tính</span>
                <strong>{formatPrice(totalPrice)}</strong>
              </p>

              <div className={styles.total}>
                <span>Tổng tiền</span>
                <strong>{formatPrice(totalPrice)}</strong>
              </div>
            </div>

            {invoiceData?.clientSecret ? (
              stripePromise ? (
                <Elements stripe={stripePromise}>
                  <StripePaymentForm
                    clientSecret={invoiceData.clientSecret}
                    invoiceId={invoiceData.invoice._id}
                    user={user}
                    onPaymentSuccess={handlePaymentSuccess}
                  />
                </Elements>
              ) : (
                <p>Chưa cấu hình khóa Stripe công khai.</p>
              )
            ) : (
              <Button
                type="primary"
                size="large"
                block
                className={styles.checkout}
                loading={isPending}
                disabled={!user || filteredProducts.length === 0}
                onClick={() => setVisible(true)}
              >
                Tiến hành thanh toán
              </Button>
            )}
          </aside>
        </div>

        <section className={styles.history}>
          <InvoiceList invoices={invoices} />
        </section>
      </div>
    </main>
  );
};

export default Cart;
