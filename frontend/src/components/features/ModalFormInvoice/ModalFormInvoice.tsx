import { useEffect, useState } from "react";
import { Modal, Form, Button, message, Table, Select, Image } from "antd";
import styles from "./ModalFormInvoice.module.scss";
import { STATUS_INVOICE } from "../../../pages/admin/ManageInvoice/utils";

const ModalFormInvoice = ({
  visible,
  onCancel,
  onSubmit,
  title = "THÊM ĐƠN MUA HÀNG MỚI",
  item,
}: any) => {
  const [form] = Form.useForm();

  const handleSubmit = (values: any) => {
    onSubmit({ ...values, id: item?._id });
    form.resetFields();
    onCancel(false);
  };

  const handleCancel = () => {
    onCancel(false);
    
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
      key: "iamge",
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

  const dataSource = item?.items.map((item: any, index: number) => ({
    key: index,
    name: item.laptop.name,
    quantity: item.quantity,
    price: item.laptop.price,
    total: item.laptop.price * item.quantity,
    image: <Image width={60} preview={false} src={item.laptop.image}/>
  }));

  const totalAmount = dataSource?.reduce(
    (sum: any, item: any) => sum + item.total,
    0
  );

  const formatDate = (isoDateString: string) => {
    const date = new Date(isoDateString);
    return (
      date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) +
      " " +
      date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    );
  };

  const options = Object.entries(STATUS_INVOICE).map(([value, label]) => ({
    value,
    label,
  }));

  return (
    <Modal
      onCancel={handleCancel}
      footer={false}
      title={<div className={styles.title}>{title}</div>}
      open={visible}
      width={"60%"}
      maskClosable={false}
      style={{ top: "24px" }}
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
              Tên khách hàng: <span>{item?.user?.name}</span>
            </p>
            <p>
              Số điện thoại: <span>{item?.phoneNumber}</span>
            </p>
            <p>
              Địa chỉ: <span>{item?.address}</span>
            </p>
          </div>
          <div>
            <p>
              Ngày mua hàng:{" "}
              <span style={{ color: "blueviolet", fontWeight: 500 }}>
                {formatDate(item?.createdAt)}
              </span>
            </p>
            <p>
              Ngày cập nhật:{" "}
              <span style={{ color: "yellowgreen", fontWeight: 500 }}>
                {formatDate(item?.updatedAt)}
              </span>
            </p>
            <p className={styles.status_box}>
              Trạng thái đơn hàng:{" "}
              {/* <span className={`${styles.status} ${styles[`${item?.status}`]}`}>
                {STATUS_INVOICE?.[item?.status as InvoiceStatus]}
              </span> */}
              <Form.Item name="status" initialValue={item?.status}>
                <Select placeholder="Chọn trạng thái" style={{ width: 150 }}>
                  {options.map((option) => (
                    <Select.Option key={option.value} value={option.value}>
                      {option.label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </p>
          </div>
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
                  <strong>{Number(totalAmount).toLocaleString()} VND</strong>
                </Table.Summary.Cell>
              </Table.Summary.Row>
            )}
          />
        </div>
        <div style={{ marginTop: 24 }} className={styles.button}>
          <Button onClick={handleCancel}>Hủy</Button>
          <Button type="primary" htmlType="submit">
            Lưu
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default ModalFormInvoice;
