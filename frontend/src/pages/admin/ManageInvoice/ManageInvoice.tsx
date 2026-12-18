import { Input, message, Select, Table } from "antd";
import styles from "./ManageInvoice.module.scss";
import { useMutation, useQuery } from "@tanstack/react-query";
import { laptopService } from "../../../core/services/laptop.service";
import { FaPenToSquare } from "react-icons/fa6";
import { AiOutlineDelete } from "react-icons/ai";
import { columns, STATUS_INVOICE } from "./utils";
import { useState } from "react";
import { useStoreContext } from "../../../context/MyContext";
import { invoiceService } from "../../../core/services/invoice.service";
import ModalFormInvoice from "../../../components/features/ModalFormInvoice/ModalFormInvoice";
const { Search } = Input;

export type InvoiceStatus =
  | "pending"
  | "paid"
  | "shipped"
  | "completed"
  | "cancelled";

const ManageInvoice = () => {
  const [isShowModal, setIsShowModal] = useState(false);
  const { options } = useStoreContext();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isShowUpdate, setIsShowUpdate] = useState(false);
  const [_id, set_id] = useState(null);
  const [status, setStatus] = useState("");

  const { data, refetch } = useQuery({
    queryKey: ["invoices", phoneNumber, status],
    queryFn: () => invoiceService.getAllInvoices({ phoneNumber, status }),
  });

  const { mutate: deleteMutation } = useMutation({
    mutationFn: invoiceService.deleteInvoice,
    onSuccess: () => {
      message.success("Xóa thành công.");
      refetch();
    },
    onError: () => {
      message.error("Xóa thất bại, đã có lỗi xảy ra.");
    },
  });

  const getNamebyKeyOptions = (key: string, label: string) => {
    const data = options?.[label].find((item: any) => item.key === key);
    return data?.name;
  };

  const datas: any = data?.map((item: any) => {
    return {
      key: item?._id,
      id: item?._id,
      name: item?.user?.name,
      address: item?.address,
      phoneNumber: item?.phoneNumber,
      updateAt: new Date(item?.updatedAt).toLocaleDateString(), // Định dạng ngày
      status: (
        <div className={`${styles.status} ${styles[`${item?.status}`]}`}>
          {STATUS_INVOICE?.[item?.status as InvoiceStatus]}
        </div>
      ),
      total: item?.totalAmount?.toLocaleString(), // Định dạng tiền tệ
      action: (
        <div className={styles.table_action}>
          <FaPenToSquare
            onClick={() => {
              setIsShowUpdate(true);
              set_id(item?._id);
            }}
            size={20}
            color="green"
          />
          <AiOutlineDelete
            onClick={() => deleteMutation(item?._id)}
            size={20}
            color="red"
          />
        </div>
      ),
    };
  });

  const { mutate: addNewLaptop } = useMutation({
    mutationFn: laptopService.createLaptop,
    onSuccess: () => {
      message.success("Laptop mới được tạo thành công.");
      refetch();
    },
    onError: (err: any) => {
      const error = err.response.data.error;
      message.error(error);
    },
  });

  const { mutate: updateLaptop } = useMutation({
    mutationFn: invoiceService.updateInvoice,
    onSuccess: () => {
      message.success("Cập nhật thông tin thành công.");
      refetch();
    },
    onError: (err: any) => {
      const error = err.response.data.error;
      message.error(error);
    },
  });

  const { data: item } = useQuery({
    queryKey: ["item-invoice", _id],
    queryFn: () => (_id ? invoiceService.getOneInvoice(_id) : null),
  });

  const handleUpdate = (values: any) => {
    updateLaptop({ ...values });
  };

  const optionss = Object.entries(STATUS_INVOICE).map(([value, label]) => ({
    value,
    label,
  }));

  return (
    <div className={styles.container}>
      <ModalFormInvoice
        onSubmit={addNewLaptop}
        visible={isShowModal}
        onCancel={setIsShowModal}
      />
      <ModalFormInvoice
        onSubmit={handleUpdate}
        visible={isShowUpdate}
        onCancel={setIsShowUpdate}
        title={`CẬP NHẬT TRẠNG THÁI ĐƠN HÀNG`}
        item={item}
      />
      <div className={styles.big_title}>Danh sách đơn hàng</div>
      <div className={styles.top}>
        <div>
          <Search
            allowClear
            onSearch={(value) => setPhoneNumber(value)}
            placeholder="Tìm so điện thoại "
          />
        </div>
        <Select
          onChange={(values) => setStatus(values)}
          placeholder="Chọn trạng thái"
          style={{ width: 150 }}
        >
          <Select.Option key="">Tất cả</Select.Option>
          {optionss.map((option) => (
            <Select.Option key={option.value} value={option.value}>
              {option.label}
            </Select.Option>
          ))}
        </Select>
      </div>
      <div className={styles.bottom}>
        <Table
          columns={columns}
          dataSource={datas}
          rowKey="id"
          scroll={{ x: 1150 }}
          pagination={{
            pageSize: 7,
            showSizeChanger: true,
            showTotal: (total) => `Tổng ${total} đơn hàng`
          }}
        />
      </div>
    </div>
  );
};

export default ManageInvoice;
