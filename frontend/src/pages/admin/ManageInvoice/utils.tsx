export const columns: any = [
  {
    title: "ID",
    dataIndex: "id",
    key: "id",
    width: "100px",
  },
  {
    title: "Tên khách hàng",
    dataIndex: "name",
    key: "name",
    width: "200px",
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
    width: "100px",
  },
  {
    title: "Ngày cập nhật",
    dataIndex: "updateAt",
    key: "updateAt",
    with: "50px",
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
