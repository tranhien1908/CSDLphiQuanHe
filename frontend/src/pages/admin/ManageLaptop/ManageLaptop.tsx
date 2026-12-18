import {
  Button,
  Image,
  Input,
  message,
  Popconfirm,
  Popover,
  Table,
  Tag,
} from "antd";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { FaPlus } from "react-icons/fa";
import { FaPenToSquare } from "react-icons/fa6";
import { AiOutlineDelete } from "react-icons/ai";

import styles from "./ManageLaptop.module.scss";
import { laptopService } from "../../../core/services/laptop.service";
import { useStoreContext } from "../../../context/MyContext";
import ModalFormLaptop from "../../../components/features/ModalFormLaptop/ModalFormLaptop";
import { columns } from "./utils";

const { Search } = Input;

const ManageLaptop = () => {
  const { options } = useStoreContext();

  const [name, setName] = useState("");
  const [isShowModal, setIsShowModal] = useState(false);
  const [isShowUpdate, setIsShowUpdate] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Lấy danh sách laptop
  const {
    data,
    refetch,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["laptops", name],
    queryFn: () =>
      laptopService.getAllLaptop({ name }),
  });

  // Lấy thông tin laptop đang chỉnh sửa
  const { data: selectedLaptop } = useQuery({
    queryKey: ["item-laptop", selectedId],
    queryFn: () =>
      laptopService.getOneLaptop(selectedId),
    enabled: Boolean(selectedId && isShowUpdate),
  });

  // Chuyển mã thông số thành tên
  const getOptionName = (
    value: string | undefined,
    category: string
  ) => {
    if (!value) return "Chưa cập nhật";

    const list = options?.[category];

    if (!Array.isArray(list)) return value;

    return (
      list.find((option: any) => option.key === value)?.name ||
      value
    );
  };

  // Định dạng giá
  const formatPrice = (price: number) =>
    Number(price).toLocaleString("vi-VN") + " ₫";

  // Thêm laptop
  const { mutate: addNewLaptop } = useMutation({
    mutationFn: laptopService.createLaptop,

    onSuccess: () => {
      message.success("Thêm laptop thành công");
      setIsShowModal(false);
      refetch();
    },

    onError: () => {
      message.error("Không thể thêm laptop");
    },
  });

  // Cập nhật laptop
  const { mutate: updateLaptop } = useMutation({
    mutationFn: laptopService.updateLaptop,

    onSuccess: () => {
      message.success("Cập nhật laptop thành công");
      setIsShowUpdate(false);
      setSelectedId(null);
      refetch();
    },

    onError: () => {
      message.error("Không thể cập nhật laptop");
    },
  });

  // Xóa laptop
  const { mutate: deleteLaptop } = useMutation({
    mutationFn: laptopService.deleteLaptop,

    onSuccess: () => {
      message.success("Đã xóa laptop");
      refetch();
    },

    onError: () => {
      message.error("Không thể xóa laptop");
    },
  });

  // Mở cửa sổ chỉnh sửa
  const openUpdate = (id: string) => {
    setSelectedId(id);
    setIsShowUpdate(true);
  };

  // Lưu chỉnh sửa
  const handleUpdate = (values: any) => {
    if (!selectedId) return;

    updateLaptop({
      id: selectedId,
      data: values,
    });
  };

  // Nội dung thông số kỹ thuật
  const renderContent = (item: any) => (
    <div className={styles.content_popover}>

      <p>
        <span>CPU</span>
        <strong>
          {getOptionName(item.specs?.processor, "processors")}
        </strong>
      </p>

      <p>
        <span>RAM</span>
        <strong>
          {getOptionName(item.specs?.ram, "ram")}
        </strong>
      </p>

      <p>
        <span>Lưu trữ</span>
        <strong>
          {getOptionName(item.specs?.storage, "storage")}
        </strong>
      </p>

      <p>
        <span>Màn hình</span>
        <strong>
          {getOptionName(item.specs?.screen, "screenSizes")}
        </strong>
      </p>

      <p>
        <span>Pin</span>
        <strong>
          {getOptionName(item.specs?.battery, "battery")}
        </strong>
      </p>

      <p>
        <span>Trọng lượng</span>
        <strong>{item.specs?.weight || "Chưa cập nhật"}</strong>
      </p>

    </div>
  );

  // Dữ liệu hiển thị trên bảng
  const datas = (Array.isArray(data) ? data : []).map(
    (item: any) => ({
      key: item._id,

      image: (
        <div className={styles.productImage}>
          <Image
            src={item.image}
            alt={item.name}
            preview
            width={70}
            height={54}
          />
        </div>
      ),

      name: (
        <div className={styles.productName}>
          {item.name}
        </div>
      ),

      brand: (
        <Tag className={styles.brandTag}>
          {getOptionName(item.brand, "brands")}
        </Tag>
      ),

      description: (
        <div className={styles.description}>
          {item.description || "Chưa có mô tả"}
        </div>
      ),

      price: (
        <strong className={styles.price}>
          {formatPrice(item.price)}
        </strong>
      ),

      quantity: (
        <span
          className={`${styles.stock} ${
            item.quantity == null
              ? styles.stockUnknown
              : item.quantity <= 0
              ? styles.stockOut
              : item.quantity <= 5
              ? styles.stockLow
              : styles.stockIn
          }`}
        >
          {item.quantity == null
            ? "Chưa cập nhật"
            : item.quantity <= 0
            ? "Hết hàng"
            : `${item.quantity} chiếc`}
        </span>
      ),

      infor: (
        <Popover
          title="Thông số kỹ thuật"
          content={renderContent(item)}
          trigger="click"
        >
          <Button
            size="small"
            className={styles.infoButton}
          >
            Xem
          </Button>
        </Popover>
      ),

      action: (
        <div className={styles.table_action}>

          <Button
            className={styles.editButton}
            icon={<FaPenToSquare />}
            aria-label={`Sửa ${item.name}`}
            onClick={() => openUpdate(item._id)}
          />

          <Popconfirm
            title="Xóa sản phẩm?"
            description="Bạn có chắc muốn xóa laptop này?"
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
            onConfirm={() => deleteLaptop(item._id)}
          >
            <Button
              danger
              className={styles.deleteButton}
              icon={<AiOutlineDelete size={18} />}
              aria-label={`Xóa ${item.name}`}
            />
          </Popconfirm>

        </div>
      ),
    })
  );

  return (
    <div className={styles.container}>

      {/* Form thêm sản phẩm */}
      <ModalFormLaptop
        onSubmit={addNewLaptop}
        visible={isShowModal}
        onCancel={setIsShowModal}
      />

      {/* Form chỉnh sửa */}
      <ModalFormLaptop
        onSubmit={handleUpdate}
        visible={isShowUpdate}
        onCancel={(visible: boolean) => {
          setIsShowUpdate(visible);

          if (!visible) {
            setSelectedId(null);
          }
        }}
        title="CHỈNH SỬA THÔNG TIN LAPTOP"
        item={selectedLaptop?.laptop}
      />

      {/* Tiêu đề */}
      <div className={styles.heading}>
        <div>
          <div className={styles.eyebrow}>
            NEXA ADMIN
          </div>

          <h1 className={styles.big_title}>
            Quản lý laptop
          </h1>

          <p className={styles.subtitle}>
            Quản lý sản phẩm, giá bán và số lượng tồn kho.
          </p>
        </div>
      </div>

      {/* Tìm kiếm và thêm mới */}
      <div className={styles.top}>

        <Search
          className={styles.searchBar}
          size="large"
          allowClear
          enterButton="Tìm kiếm"
          placeholder="Nhập tên laptop..."
          onSearch={(value) => setName(value.trim())}
          onChange={(event) => {
            if (!event.target.value) setName("");
          }}
        />

        <Button
          type="primary"
          className={styles.addButton}
          icon={<FaPlus />}
          onClick={() => setIsShowModal(true)}
        >
          Thêm laptop
        </Button>

      </div>

      {/* Tổng sản phẩm */}
      <div className={styles.resultCount}>
        Tổng sản phẩm
        <strong>{datas.length}</strong>
      </div>

      {/* Thông báo lỗi */}
      {isError && (
        <div className={styles.error}>
          Không tải được danh sách laptop. Vui lòng kiểm tra kết nối.
          <Button size="small" onClick={() => refetch()}>
            Thử lại
          </Button>
        </div>
      )}

      {/* Bảng sản phẩm */}
      <div className={styles.bottom}>

        <Table
          columns={columns}
          dataSource={datas}
          rowKey="key"
          loading={isLoading}
          scroll={{ x: 1120 }}
          pagination={{
            pageSize: 7,
            showSizeChanger: true,
            showTotal: (total) => `Tổng ${total} sản phẩm`,
          }}
          locale={{
            emptyText: "Không tìm thấy laptop",
          }}
        />

      </div>

    </div>
  );
};

export default ManageLaptop;