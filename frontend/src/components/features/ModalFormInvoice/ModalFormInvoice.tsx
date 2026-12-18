import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Descriptions,
  Image,
  Modal,
  Select,
  Spin,
  Table,
} from "antd";
import { STATUS_INVOICE } from "../../../pages/admin/ManageInvoice/utils";

type Props = {
  visible: boolean;
  onCancel: () => void;
  onSubmit: (values: { status: string }) => void;
  item?: any;
  loading?: boolean;
  error?: boolean;
  saving?: boolean;
  readOnly?: boolean;
};

const ModalFormInvoice = ({
  visible,
  onCancel,
  onSubmit,
  item,
  loading = false,
  error = false,
  saving = false,
  readOnly = false,
}: Props) => {
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (visible) setStatus(item?.status || "");
  }, [visible, item]);

  const money = (value: number) =>
    Number(value || 0).toLocaleString("vi-VN") + " ₫";

  const date = (value?: string) => {
    if (!value) return "—";
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime())
      ? "—"
      : parsed.toLocaleString("vi-VN");
  };

  const products = (item?.items || []).map((entry: any, index: number) => ({
    key: index,
    name: entry.laptop?.name || "Sản phẩm",
    image: entry.laptop?.image,
    price: Number(entry.laptop?.price || 0),
    quantity: Number(entry.quantity || 0),
  }));

  const columns = [
    {
      title: "Sản phẩm",
      key: "product",
      render: (_: unknown, product: any) => (
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {product.image && (
            <Image
              src={product.image}
              alt={product.name}
              width={64}
              height={48}
              style={{ objectFit: "contain" }}
            />
          )}
          <strong>{product.name}</strong>
        </div>
      ),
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
      render: money,
    },
    {
      title: "Thành tiền",
      key: "total",
      render: (_: unknown, product: any) =>
        money(product.price * product.quantity),
    },
  ];

  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      width={860}
      title={readOnly ? "Chi tiết đơn hàng" : "Cập nhật trạng thái"}
      footer={
        readOnly ? (
          <Button onClick={onCancel}>Đóng</Button>
        ) : (
          <>
            <Button onClick={onCancel}>Hủy</Button>
            <Button
              type="primary"
              loading={saving}
              disabled={!item || !status}
              onClick={() => onSubmit({ status })}
            >
              Lưu trạng thái
            </Button>
          </>
        )
      }
    >
      {loading ? (
        <div style={{ padding: 32, textAlign: "center" }}>
          <Spin />
        </div>
      ) : error ? (
        <Alert type="error" message="Không tải được chi tiết đơn hàng" />
      ) : item ? (
        <>
          <Descriptions
            bordered
            size="small"
            column={{ xs: 1, sm: 2 }}
            title="Thông tin người nhận"
          >
            <Descriptions.Item label="Khách hàng">
              {item.user?.name || "—"}
            </Descriptions.Item>
            <Descriptions.Item label="Điện thoại">
              {item.phoneNumber || "—"}
            </Descriptions.Item>
            <Descriptions.Item label="Địa chỉ" span={2}>
              {item.address || "—"}
            </Descriptions.Item>
            <Descriptions.Item label="Ngày đặt">
              {date(item.createdAt)}
            </Descriptions.Item>
            <Descriptions.Item label="Ngày cập nhật">
              {date(item.updatedAt)}
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái" span={2}>
              {readOnly ? (
                STATUS_INVOICE[item.status as keyof typeof STATUS_INVOICE] || item.status
              ) : (
                <Select
                  value={status}
                  onChange={setStatus}
                  style={{ width: 180 }}
                  options={Object.entries(STATUS_INVOICE).map(([value, label]) => ({
                    value,
                    label,
                  }))}
                />
              )}
            </Descriptions.Item>
          </Descriptions>

          <div style={{ marginTop: 24 }}>
            <h3>Sản phẩm trong đơn</h3>
            <Table
              columns={columns}
              dataSource={products}
              rowKey="key"
              pagination={false}
              scroll={{ x: 560 }}
            />
          </div>

          <div
            style={{
              marginTop: 18,
              textAlign: "right",
              color: "#2563eb",
              fontSize: 20,
              fontWeight: 700,
            }}
          >
            Tổng tiền: {money(item.totalAmount)}
          </div>
        </>
      ) : null}
    </Modal>
  );
};

export default ModalFormInvoice;