import React, { useState } from "react";
import { Button, Drawer, Descriptions, Row, Col, Tabs } from "antd";
import { STATUS_INVOICE } from "../../admin/ManageInvoice/utils";
import styles from "../../admin/ManageInvoice/ManageInvoice.module.scss";

// Định nghĩa kiểu dữ liệu cho hóa đơn
interface LaptopSpecs {
  processor: string;
  ram: string;
  storage: string;
  screen: string;
  battery: string;
  weight: string;
}

interface Laptop {
  specs: LaptopSpecs;
  id: string;
  name: string;
  brand: string;
  price: number;
  image: string;
}

interface InvoiceItem {
  laptop: Laptop;
  quantity: number;
  _id: string;
}

interface User {
  id: string;
  name: string;
  email: string;
}

interface Invoice {
  user: User;
  _id: string;
  items: InvoiceItem[];
  totalAmount: number;
  status: string;
  address: string;
  phoneNumber: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

interface InvoiceListProps {
  invoices: Invoice[];
}

const InvoiceList: React.FC<{ invoices: Invoice[] }> = ({ invoices }) => {
  const [visible, setVisible] = useState(false); // Quản lý trạng thái Drawer
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null); // Lưu trữ hóa đơn được chọn

  // Hàm mở Drawer
  const showDrawer = () => {
    setVisible(true);
  };

  // Hàm đóng Drawer
  const closeDrawer = () => {
    setSelectedInvoice(null);
    setVisible(false);
  };

  // Hàm chọn hóa đơn để xem chi tiết
  const showInvoiceDetails = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
  };

  return (
    <div className="p-4">
      {/* Nút bấm để mở Drawer */}
      <Button type="primary" onClick={showDrawer}>
        Đơn hàng đã mua
      </Button>

      {/* Drawer hiển thị thông tin chi tiết */}
      <Drawer
        title="Danh sách đơn hàng"
        placement="left" // Đặt vị trí của Drawer bên trái
        closable={true}
        onClose={closeDrawer}
        open={visible}
        width={600} // Chiều rộng của Drawer (để hiển thị 2 cột)
        className="ant-drawer-custom"
        style={{ marginTop: 110 }}
      >
        <Row gutter={20}>
          {/* Cột danh sách hóa đơn */}
          <Col span={12}>
            <div
              className="space-y-4"
              style={{
                display: "flex",
                flexDirection: "column-reverse",
                gap: "20px",
              }}
            >
              {invoices &&
                invoices.map((invoice) => (
                  <div
                    key={invoice._id}
                    className="p-4 border rounded shadow-sm bg-white hover:shadow-md transition"
                  >
                    <p
                      className={`${styles.status} ${
                        styles[`${invoice?.status}`]
                      }`}
                    >
                      {/* @ts-ignore */}
                      Trạng thái: {STATUS_INVOICE[invoice.status]}
                    </p>
                    <p>Tổng tiền: {invoice.totalAmount.toLocaleString()} VND</p>
                    <Button
                      type="link"
                      onClick={() => showInvoiceDetails(invoice)}
                      className="text-blue-500"
                    >
                      Xem chi tiết
                    </Button>
                  </div>
                ))}
            </div>
          </Col>

          {/* Cột chi tiết hóa đơn */}
          <Col span={12}>
            <p>
              <strong style={{ color: "#81c408", fontSize: 20 }}>
                Thông tin đơn hàng
              </strong>
            </p>
            {selectedInvoice ? (
              <div className="mt-4">
                <Descriptions column={1} bordered>
                  <Descriptions.Item label="Thời gian">
                    {new Date(selectedInvoice.updatedAt).toLocaleString()}
                  </Descriptions.Item>
                  <Descriptions.Item label="Trạng thái">
                    {/* @ts-ignore */}
                    {STATUS_INVOICE[selectedInvoice.status]}
                  </Descriptions.Item>
                  <Descriptions.Item label="Tổng tiền">
                    {selectedInvoice.totalAmount.toLocaleString()} VND
                  </Descriptions.Item>
                  <Descriptions.Item label="Số lượng">
                    {selectedInvoice.items.reduce(
                      (total, item) => total + item.quantity,
                      0
                    )}
                  </Descriptions.Item>
                  <Descriptions.Item label="Địa chỉ">
                    {selectedInvoice.address}
                  </Descriptions.Item>
                  <Descriptions.Item label="Số điện thoại">
                    {selectedInvoice.phoneNumber}
                  </Descriptions.Item>
                </Descriptions>
              </div>
            ) : (
              <p className="my-10">
                Vui lòng chọn một đơn hàng để xem chi tiết.
              </p>
            )}
          </Col>
        </Row>
      </Drawer>
    </div>
  );
};

export default InvoiceList;
