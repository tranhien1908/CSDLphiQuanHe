import { useEffect, useState } from "react";
import { Modal, Form, Button, Table, Select, Image, Input } from "antd";
import styles from "./FormBuy.module.scss";
import { STATUS_INVOICE } from "../../../pages/admin/ManageInvoice/utils";
import { useStoreContext } from "../../../context/MyContext";

const FormBuy = ({
  visible,
  onCancel,
  onSubmit,
  title = "THÊM ĐƠN MUA HÀNG MỚI",
  item,
  localData,
  filteredProducts,
}: any) => {
  const [form] = Form.useForm();
  const { user } = useStoreContext();

  const handleSubmit = (values: any) => {
    onSubmit({ ...values });
    form.resetFields();
    onCancel(false);
  };

  const handleCancel = () => {
    onCancel(false);
    form.resetFields();
  };

  useEffect(() => {
    if (item) {
      form.setFieldsValue(item);
    }
  }, [item, visible]);

  const columns = [
    {
      title: "Hình ảnh",
      dataIndex: "image",
      key: "image",
    },
    {
      title: "Tên sản phẩm",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Số lượng",
      dataIndex: "quantity",
      key: "quantity",
    },
    {
      title: "Đơn giá",
      dataIndex: "price",
      key: "price",
      render: (price: number) => price.toLocaleString() + " VND", // Định dạng số tiền
    },
    {
      title: "Thành tiền",
      dataIndex: "total",
      key: "total",
      render: (total: number) => total.toLocaleString() + " VND",
    },
  ];

  const [dataSource, setDatas] = useState([]);

  useEffect(() => {
    const datass: any = filteredProducts?.map((item: any) => {
      return {
        key: item?._id,

        image: (
          <Image src={item?.image} preview={false} width={60} height={60} />
        ),
        name: item?.name,
        price: Number(item?.price).toLocaleString(),
        quantity: item?.selectedQuantity,
        total: Number(
          item?.price * Number(item?.selectedQuantity)
        ).toLocaleString(),
      };
    });
    setDatas(datass);
  }, [filteredProducts]);

  const totalPrice = filteredProducts.reduce((total: any, product: any) => {
    return total + product.price * product.selectedQuantity;
  }, 0);

  return (
    <Modal
      onCancel={handleCancel}
      footer={false}
      title={<div className={styles.title}>{title}</div>}
      open={visible}
      width={"60%"}
      style={{ top: "24px" }}
      className={styles.form_buy}
      rootClassName={styles.form_buy}
    >
      <Form
        className={styles.form}
        onFinish={handleSubmit}
        form={form}
        layout="vertical"
      >
        <div className={styles.session}>Thông tin chung</div>
        <div className={styles.info}>
          <div>
            <p>
              Tên khách hàng: <span>{user?.name}</span>
            </p>
            <p className={styles.input}>
              Số điện thoại:{" "}
              <Form.Item
                name="phoneNumber"
                rules={[
                  {
                    required: true,
                    message: "Số điện thoại không được bỏ trống.",
                  },
                ]}
              >
                <Input />
              </Form.Item>
            </p>
            <p className={styles.input}>
              Địa chỉ:{" "}
              <Form.Item
                name="address"
                rules={[
                  {
                    required: true,
                    message: "Địa chỉ không được bỏ trống.",
                  },
                ]}
              >
                <Input />
              </Form.Item>
            </p>
          </div>
          <div></div>
        </div>
        <div style={{ marginTop: 24 }}>
          <div className={styles.session}>Chi tiết đơn hàng</div>
          <Table
            dataSource={dataSource}
            columns={columns}
            pagination={false}
            summary={() => (
              <Table.Summary.Row>
                <Table.Summary.Cell index={0} colSpan={3} align="right">
                  <strong>Tổng tiền:</strong>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={1}>
                  <strong>{Number(totalPrice).toLocaleString()} VND</strong>
                </Table.Summary.Cell>
              </Table.Summary.Row>
            )}
          />
        </div>
        <div style={{ marginTop: 24 }} className={styles.button}>
          <Button onClick={handleCancel}>Hủy</Button>
          <Button type="primary" htmlType="submit">
            Mua hàng
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default FormBuy;
