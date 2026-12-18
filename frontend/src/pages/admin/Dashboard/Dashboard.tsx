import { useQuery } from "@tanstack/react-query";
import { Alert, Spin, Table } from "antd";
import { Link } from "react-router-dom";
import {
  FaLaptop,
  FaFileInvoiceDollar,
  FaDollarSign,
  FaExclamationTriangle,
} from "react-icons/fa";

import { laptopService } from "../../../core/services/laptop.service";
import { invoiceService } from "../../../core/services/invoice.service";
import styles from "./Dashboard.module.scss";

type Laptop = {
  _id: string;
  quantity?: number;
};

type Invoice = {
  _id: string;
  user?: { name?: string };
  totalAmount: number;
  status: string;
  createdAt: string;
};

const statusNames: Record<string, string> = {
  pending: "Chờ xử lý",
  paid: "Đã thanh toán",
  shipped: "Đã giao hàng",
  completed: "Hoàn thành",
  cancelled: "Đã hủy",
};

const formatMoney = (value: number) =>
  Number(value).toLocaleString("vi-VN") + " ₫";

const Dashboard = () => {
  const laptopsQuery = useQuery({
    queryKey: ["dashboard-laptops"],
    queryFn: () => laptopService.getAllLaptop({}),
  });

  const invoicesQuery = useQuery({
    queryKey: ["dashboard-invoices"],
    queryFn: () => invoiceService.getAllInvoices({}),
  });

  if (laptopsQuery.isLoading || invoicesQuery.isLoading) {
    return (
      <div className={styles.loading}>
        <Spin size="large" />
        <p>Đang tải thống kê...</p>
      </div>
    );
  }

  if (laptopsQuery.isError || invoicesQuery.isError) {
    return (
      <Alert
        type="error"
        message="Không tải được dữ liệu Dashboard"
        description="Hãy kiểm tra backend và kết nối MongoDB."
        showIcon
      />
    );
  }

  const laptops: Laptop[] = Array.isArray(laptopsQuery.data)
    ? laptopsQuery.data
    : [];

  const invoices: Invoice[] = Array.isArray(invoicesQuery.data)
    ? invoicesQuery.data
    : [];

  // Các trạng thái được xem là đã thanh toán
  const revenueOrders = invoices.filter((order) =>
    ["paid", "shipped", "completed"].includes(order.status)
  );

  const revenue = revenueOrders.reduce(
    (sum, order) => sum + (Number(order.totalAmount) || 0),
    0
  );

  // Sắp hết hàng từ 1 đến 5 chiếc
  const lowStock = laptops.filter(
    (item) =>
      item.quantity != null &&
      item.quantity > 0 &&
      item.quantity <= 5
  ).length;

  const now = new Date();
  const year = now.getFullYear();

  // Doanh thu theo tháng trong năm hiện tại
  const months = Array.from({ length: 12 }, (_, index) => {
    const amount = revenueOrders.reduce((sum, order) => {
      const date = new Date(order.createdAt);

      if (
        date.getFullYear() === year &&
        date.getMonth() === index
      ) {
        return sum + (Number(order.totalAmount) || 0);
      }

      return sum;
    }, 0);

    return {
      label: `T${index + 1}`,
      amount,
    };
  });

  const maxRevenue = Math.max(
    1,
    ...months.map((month) => month.amount)
  );

  const recentOrders = [...invoices]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  const cards = [
    {
      title: "Tổng sản phẩm",
      value: laptops.length.toLocaleString("vi-VN"),
      icon: <FaLaptop />,
      color: "blue",
    },
    {
      title: "Tổng đơn hàng",
      value: invoices.length.toLocaleString("vi-VN"),
      icon: <FaFileInvoiceDollar />,
      color: "purple",
    },
    {
      title: "Tổng doanh thu",
      value: formatMoney(revenue),
      icon: <FaDollarSign />,
      color: "green",
    },
    {
      title: "Sắp hết hàng",
      value: lowStock.toLocaleString("vi-VN"),
      icon: <FaExclamationTriangle />,
      color: "orange",
    },
  ];

  const columns = [
    {
      title: "Khách hàng",
      key: "customer",
      render: (_: unknown, order: Invoice) =>
        order.user?.name || "Chưa cập nhật",
    },
    {
      title: "Ngày đặt",
      dataIndex: "createdAt",
      key: "date",
      render: (value: string) =>
        value
          ? new Date(value).toLocaleDateString("vi-VN")
          : "—",
    },
    {
      title: "Tổng tiền",
      dataIndex: "totalAmount",
      key: "total",
      render: (value: number) => (
        <strong className={styles.money}>
          {formatMoney(value)}
        </strong>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      render: (status: string) => (
        <span className={styles.status}>
          {statusNames[status] || status}
        </span>
      ),
    },
  ];

  return (
    <div className={styles.dashboard}>
      <div className={styles.heading}>
        <span>NEXA ADMIN</span>
        <h1>Tổng quan hệ thống</h1>
        <p>Thống kê hoạt động của cửa hàng laptop.</p>
      </div>

      <div className={styles.statsGrid}>
        {cards.map((card) => (
          <div className={styles.statCard} key={card.title}>
            <div
              className={`${styles.statIcon} ${styles[card.color]}`}
            >
              {card.icon}
            </div>

            <div className={styles.statContent}>
              <p>{card.title}</p>
              <strong>{card.value}</strong>
            </div>
          </div>
        ))}
      </div>

      <section className={styles.panel}>
        <div className={styles.panelHeading}>
          <div>
            <h2>Biểu đồ doanh thu</h2>
            <p>Năm {year}</p>
          </div>
        </div>

        <div className={styles.chart}>
          {months.map((month) => (
            <div className={styles.chartColumn} key={month.label}>
              <div className={styles.barTrack}>
                <div
                  className={styles.bar}
                  style={{
                    height: `${(month.amount / maxRevenue) * 100}%`,
                  }}
                  title={`${month.label}: ${formatMoney(month.amount)}`}
                />
              </div>
              <span>{month.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeading}>
          <div>
            <h2>Đơn hàng gần đây</h2>
            <p>5 đơn hàng mới nhất</p>
          </div>

          <Link
            className={styles.viewLink}
            to="/admin/invoice"
          >
            Xem tất cả →
          </Link>
        </div>

        <Table
          rowKey="_id"
          columns={columns}
          dataSource={recentOrders}
          pagination={false}
          scroll={{ x: 600 }}
          locale={{ emptyText: "Chưa có đơn hàng" }}
        />
      </section>

      <div className={styles.quickLinks}>
        <Link to="/admin/laptop">
          Quản lý laptop →
        </Link>

        <Link to="/admin/invoice">
          Quản lý đơn hàng →
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
