export const columns: any = [
  {
    title: "Tên khách hàng",
    dataIndex: "name",
    key: "name",
  },
  {
    title: "Địa chỉ",
    dataIndex: "address",
    key: "address",
  },
  {
    title: "Số điện thoại",
    dataIndex: "phoneNumber",
    key: "phoneNumber",
  },
  {
    title: "Ngày cập nhật",
    dataIndex: "updateAt",
    key: "updateAt",
    width: 120,
  },
  {
    title: "Trạng thái",
    dataIndex: "status",
    key: "status",
  },
  {
    title: "Tổng tiền",
    dataIndex: "total",
    key: "total",
  },
  {
    title: "Hành động",
    dataIndex: "action",
    key: "action",
  },
];
export const STATUS_INVOICE = {
  pending: "Chờ xử lý",
  paid: "Đã thanh toán",
  shipped: "Đã giao hàng",
  completed: "Hoàn thành",
  cancelled: "Đã hủy",
};
