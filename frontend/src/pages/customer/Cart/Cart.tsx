import { Button, Image, InputNumber, message, Table } from "antd";
import { useStoreContext } from "../../../context/MyContext";
import styles from "./Cart.module.scss";
import { colorBrand } from "../../../core/config/constant";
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

const stripePromise = loadStripe(
  "pk_test_51QWC7sFE7w1WdU6Nd4ucIRe7CEiBsBYhWRENwQjw2FngixgPQiqq2muukvAsLAiSYbCKpPZWFOZAi968lsMa1YT900d02La2DU"
);

const Cart = () => {
  const { user, isChange, setIsChange } = useStoreContext();
  const [filteredProducts, setFilteredProducts] = useState<any>([]);
  const [localData, setLocalData] = useState<any>([]);
  const navigate = useNavigate();

  const { data: laptops } = useQuery({
    queryKey: ["laptops"],
    queryFn: laptopService.getAllLaptop,
  });

  const { data: invoices, refetch } = useQuery({
    queryKey: ["invoices", user.id],
    queryFn: () => invoiceService.getAllInvoices({ userId: user.id }),
  });

  useEffect(() => {
    const loadCart = () => {
      const storedCart = localStorage.getItem(`CART_${user?.id}`);
      setLocalData(storedCart ? JSON.parse(storedCart) : []);
    };

    loadCart();
  }, [user, isChange]);

  useEffect(() => {
    const items = localData
      .map((item: any) => {
        const product = laptops?.find(
          (product: any) => product._id === item.id
        );
        return product ? { ...product, selectedQuantity: item.quantity } : null;
      })
      .filter((product: any) => product !== null);

    setFilteredProducts(items);
  }, [laptops, localData, isChange]);

  const totalPrice = filteredProducts.reduce((total: any, product: any) => {
    return total + product.price * product.selectedQuantity;
  }, 0);

  const columns = [
    {
      title: "",
      dataIndex: "delete",
      key: "delete",
      width: "100px",
    },
    {
      title: "Hình ảnh",
      dataIndex: "image",
      key: "image",
      width: "100px",
    },
    {
      title: "Tên",
      dataIndex: "name",
      key: "name",
      width: "200px",
    },
    {
      title: "Đơn giá",
      dataIndex: "price",
      key: "price",
    },
    {
      title: "Số lượng",
      dataIndex: "quantity",
      key: "quantity",
      width: "150px",
    },
    {
      title: "Thành tiền",
      dataIndex: "total",
      key: "total",
    },
  ];

  const handleRemove = (id: string) => {
    const updatedLocalData = localData.filter((item: any) => item.id !== id);
    setIsChange(!isChange);
    localStorage.setItem(`CART_${user?.id}`, JSON.stringify(updatedLocalData));
  };

  const handlePlus = (id: string, quantity: number) => {
    const updatedLocalData = localData.map((item: any) =>
      item.id === id ? { ...item, quantity: quantity + 1 } : item
    );
    setIsChange(!isChange);
    localStorage.setItem(`CART_${user?.id}`, JSON.stringify(updatedLocalData));
  };

  const handleSub = (id: string, quantity: number) => {
    if (quantity > 1) {
      const updatedLocalData = localData.map((item: any) =>
        item.id === id ? { ...item, quantity: quantity - 1 } : item
      );
      setIsChange(!isChange);
      localStorage.setItem(
        `CART_${user?.id}`,
        JSON.stringify(updatedLocalData)
      );
    } else {
      message.warning("Số lượng không thể nhỏ hơn 1");
    }
  };

  const [datas, setDatas] = useState([]);

  useEffect(() => {
    const datass: any = filteredProducts?.map((item: any) => {
      return {
        key: item?._id,
        delete: (
          <span
            style={{ cursor: "pointer" }}
            onClick={() => handleRemove(item?._id)}
          >
            X
          </span>
        ),
        image: (
          <Image src={item?.image} preview={false} width={60} height={60} />
        ),
        name: item?.name,
        price: Number(item?.price).toLocaleString(),
        quantity: (
          <InputNumber
            addonBefore={
              <span
                onClick={() => handleSub(item?._id, item?.selectedQuantity)}
                style={{ cursor: "pointer" }}
              >
                -
              </span>
            }
            addonAfter={
              <span
                onClick={() => handlePlus(item?._id, item?.selectedQuantity)}
                style={{ cursor: "pointer" }}
              >
                +
              </span>
            }
            value={item?.selectedQuantity}
            min={0}
          />
        ),
        total: Number(
          item?.price * Number(item?.selectedQuantity)
        ).toLocaleString(),
      };
    });
    setDatas(datass);
  }, [filteredProducts]);

  const [visible, setVisible] = useState(false);
  const [invoiceData, setInvoiceData] = useState<any>(null);

  const { mutate: createInvoiceMutate } = useMutation({
    mutationFn: invoiceService.createInvoice,
    onSuccess: (res) => {
      message.success("Hóa đơn tạo thành công");
      localStorage.removeItem(`CART_${user?.id}`);
      setInvoiceData(res);
      setIsChange(!isChange);
      refetch();
    },
    onError: (err) => {
      message.error("Không thể tạo hóa đơn");
    },
  });

  const onSubmit = (values: any) => {
    const items = localData.map((item: any) => ({
      laptop: item.id,
      quantity: item.quantity,
    }));
    createInvoiceMutate({ ...values, userId: user.id, items });
  };

  const handlePaymentSuccess = async (invoiceId: string) => {
    try {
      await invoiceService.updateInvoice({
        id: invoiceId,
        status: "paid",
      });
      setIsChange(!isChange);
      refetch();
      setInvoiceData(null);
      message.success("Hóa đơn đã được cập nhật trạng thái thành công!");
    } catch (error) {
      message.error("Lỗi khi cập nhật trạng thái hóa đơn.");
      console.error(error);
    }
  };

  return (
    <div className={styles.layout}>
      <FormBuy
        filteredProducts={filteredProducts}
        datas={datas}
        localData={localData}
        visible={visible}
        onSubmit={onSubmit}
        onCancel={setVisible}
        title="XÁC NHẬN MUA"
      />
      <div className={styles.title}>GIỎ HÀNG</div>
      <div className={styles.container}>
        <div className={styles.left}>
          <Table
            columns={columns}
            dataSource={datas}
            pagination={false}
          ></Table>
          <div
            className="d-flex justify-content-between"
            style={{ padding: 12 }}
          >
            <p style={{ color: "black", fontWeight: 600 }}>Tiếp tục mua hàng</p>
            <Button onClick={() => navigate("/")} size="large">
              Mua thêm
            </Button>
          </div>
        </div>
        <div className={styles.right}>
          <div className={styles.right_top}>
            <p>
              Tạm tính: <span>{Number(totalPrice).toLocaleString()} VND</span>
            </p>
            <p>
              Tổng tiền:{" "}
              <span
                style={{ color: colorBrand, fontSize: 20 }}
                className="fw-bold"
              >
                {Number(totalPrice).toLocaleString()} VND
              </span>
            </p>
          </div>
          {invoiceData && invoiceData.clientSecret ? (
            <Elements stripe={stripePromise}>
              <StripePaymentForm
                clientSecret={invoiceData.clientSecret}
                invoiceId={invoiceData.invoice._id}
                user={user}
                onPaymentSuccess={handlePaymentSuccess}
              />
            </Elements>
          ) : (
            <Button
              onClick={() => setVisible(true)}
              size="large"
              style={{ width: 200 }}
              type="primary"
            >
              Thanh toán
            </Button>
          )}
        </div>
      </div>
      <InvoiceList invoices={invoices} />
    </div>
  );
};

export default Cart;
