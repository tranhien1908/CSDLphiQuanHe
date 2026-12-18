import { Button, Input, message, Popconfirm, Select, Table } from "antd";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { AiOutlineDelete, AiOutlineEye } from "react-icons/ai";
import { FaPenToSquare } from "react-icons/fa6";
import styles from "./ManageInvoice.module.scss";
import { columns, STATUS_INVOICE } from "./utils";
import { invoiceService } from "../../../core/services/invoice.service";
import ModalFormInvoice from "../../../components/features/ModalFormInvoice/ModalFormInvoice";

const ManageInvoice = () => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<"view" | "edit">("view");

  const { data, refetch, isLoading, isError } = useQuery({
    queryKey: ["invoices", phoneNumber, status],
    queryFn: () =>
      invoiceService.getAllInvoices({ phoneNumber, status }),
  });

  const detailQuery = useQuery({
    queryKey: ["item-invoice", selectedId],
    queryFn: () => invoiceService.getOneInvoice(selectedId),
    enabled: Boolean(selectedId),
  });

  const updateMutation = useMutation({
    mutationFn: invoiceService.updateInvoice,
    onSuccess: () => {
      message.success("Đã cập nhật trạng thái");
      setSelectedId(null);
      refetch();
    },
    onError: () => message.error("Không thể cập nhật đơn hàng"),
  });

  const deleteMutation = useMutation({
    mutationFn: invoiceService.deleteInvoice,
    onSuccess: () => {
      message.success("Đã xóa đơn hàng");
      refetch();
    },
    onError: () => message.error("Không thể xóa đơn hàng"),
  });

  const openInvoice = (id: string, nextMode: "view" | "edit") => {
    setMode(nextMode);
    setSelectedId(id);
  };

  const rows = (Array.isArray(data) ? data : []).map((item: any) => ({
    key: item._id,
    id: item._id,
    name: item.user?.name || "—",
    address: item.address || "—",
    phoneNumber: item.phoneNumber || "—",
    updateAt: item.updatedAt
      ? new Date(item.updatedAt).toLocaleDateString("vi-VN")
      : "—",
    status: (
      <span className={`${styles.status} ${styles[item.status] || ""}`}>
        {STATUS_INVOICE[item.status as keyof typeof STATUS_INVOICE] || item.status}
      </span>
    ),
    total: (
      <strong className={styles.totalPrice}>
        {Number(item.totalAmount).toLocaleString("vi-VN")} ₫
      </strong>
    ),
    action: (
      <div className={styles.table_action}>
        <Button
          className={styles.viewButton}
          icon={<AiOutlineEye size={18} />}
          onClick={() => openInvoice(item._id, "view")}
          aria-label="Xem chi tiết"
        />

        <Button
          icon={<FaPenToSquare />}
          onClick={() => openInvoice(item._id, "edit")}
          aria-label="Sửa trạng thái"
        />

        <Popconfirm
          title="Xóa đơn hàng?"
          description="Bạn có chắc muốn xóa đơn hàng này?"
          okText="Xóa"
          cancelText="Hủy"
          okButtonProps={{ danger: true }}
          onConfirm={() => deleteMutation.mutate(item._id)}
        >
          <Button
            danger
            icon={<AiOutlineDelete size={18} />}
            aria-label="Xóa đơn hàng"
          />
        </Popconfirm>
      </div>
    ),
  }));

  return (
    <div className={styles.container}>
      <div>
        <div className={styles.eyebrow}>NEXA ADMIN</div>
        <h1 className={styles.big_title}>Quản lý đơn hàng</h1>
        <p className={styles.subtitle}>
          Theo dõi đơn hàng và cập nhật trạng thái.
        </p>
      </div>

      <div className={styles.top}>
        <Input.Search
          size="large"
          allowClear
          placeholder="Tìm số điện thoại..."
          onSearch={(value) => setPhoneNumber(value.trim())}
          onChange={(e) => {
            if (!e.target.value) setPhoneNumber("");
          }}
        />

        <Select
          size="large"
          value={status}
          onChange={setStatus}
          options={[
            { value: "", label: "Tất cả trạng thái" },
            ...Object.entries(STATUS_INVOICE).map(([value, label]) => ({
              value,
              label,
            })),
          ]}
        />
      </div>

      {isError && <p>Không tải được đơn hàng. Hãy kiểm tra backend.</p>}

      <div className={styles.bottom}>
        <Table
          columns={columns.filter((column: any) => column.dataIndex !== "id")}
          dataSource={rows}
          rowKey="id"
          loading={isLoading}
          scroll={{ x: 1050 }}
          pagination={{
            pageSize: 7,
            showSizeChanger: true,
            showTotal: (total) => `Tổng ${total} đơn hàng`,
          }}
        />
      </div>

      <ModalFormInvoice
        visible={Boolean(selectedId)}
        onCancel={() => setSelectedId(null)}
        item={detailQuery.data}
        loading={detailQuery.isLoading}
        error={detailQuery.isError}
        saving={updateMutation.isPending}
        readOnly={mode === "view"}
        onSubmit={(values: { status: string }) => {
          if (selectedId) {
            updateMutation.mutate({ id: selectedId, status: values.status });
          }
        }}
      />
    </div>
  );
};

export default ManageInvoice;