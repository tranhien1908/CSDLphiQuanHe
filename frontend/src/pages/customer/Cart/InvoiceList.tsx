import React, { useState } from "react";
import { Button, Modal, Descriptions, Row, Col, Rate, Input, message, Empty } from "antd";
import { STATUS_INVOICE } from "../../admin/ManageInvoice/utils";
import styles from "../../admin/ManageInvoice/ManageInvoice.module.scss";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { reviewService } from "../../../core/services/review.service";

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

const InvoiceList: React.FC<{ invoices: Invoice[] }> = ({ invoices }) => {
  const [visible, setVisible] = useState(false); // Quản lý trạng thái Drawer
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null); // Lưu trữ hóa đơn được chọn
  const [reviewTarget, setReviewTarget] = useState<Laptop | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const queryClient = useQueryClient();
  const canReview = Boolean(selectedInvoice && ["paid", "shipped", "completed"].includes(selectedInvoice.status));

  const reviewStatusQuery = useQuery({
    queryKey: ["my-reviews", selectedInvoice?._id],
    queryFn: () => reviewService.getInvoiceReviewStatus(selectedInvoice!._id),
    enabled: Boolean(visible && selectedInvoice && canReview),
  });

  const createReviewMutation = useMutation({
    mutationFn: reviewService.createReview,
    onSuccess: (_result, variables) => {
      message.success("Đã gửi đánh giá sản phẩm.");
      setReviewTarget(null);
      setComment("");
      setRating(0);
      queryClient.invalidateQueries({ queryKey: ["my-reviews", variables.invoiceId] });
      queryClient.invalidateQueries({ queryKey: ["product-reviews", variables.laptopId] });
    },
    onError: (error: any) => {
      message.error(error.response?.data?.error || "Không thể gửi đánh giá.");
    },
  });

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
    setReviewTarget(null);
  };

  return (
    <div className="p-4">
      {/* Nút bấm để mở Drawer */}
      <Button type="primary" onClick={showDrawer}>
        Đơn hàng đã mua
      </Button>

      {/* Hộp thoại giữa màn hình, cuộn nội dung bên trong */}
      <Modal
        title="Danh sách đơn hàng"
        centered
        closable
        onCancel={closeDrawer}
        footer={null}
        open={visible}
        width="min(760px, calc(100vw - 32px))"
        className="review-order-modal"
        styles={{
          body: {
            maxHeight: "calc(100vh - 160px)",
            overflowY: "auto",
            overflowX: "hidden",
            overscrollBehavior: "contain",
          },
        }}
      >
        <Row gutter={20}>
          {/* Cột danh sách hóa đơn */}
          <Col xs={24}>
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
          <Col xs={24}>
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

                <h3 style={{ marginTop: 24 }}>Sản phẩm trong đơn</h3>
                <div style={{ display: "grid", gap: 14 }}>
                  {selectedInvoice.items.map((item) => {
                    const laptopId = String(item.laptop.id);
                    const existingReview = reviewStatusQuery.data?.reviews?.find(
                      (review: any) => String(review.laptop) === laptopId
                    );

                    return (
                      <article key={laptopId} style={{ border: "1px solid #e2e8f0", borderRadius: 12, padding: 14 }}>
                        <strong>{item.laptop.name}</strong>
                        <p style={{ margin: "4px 0 10px", color: "#64748b" }}>
                          {item.quantity} chiếc · {item.laptop.price.toLocaleString("vi-VN")} VND/chiếc
                        </p>
                        {existingReview ? (
                          <div>
                            <Rate disabled value={existingReview.rating} />
                            <p style={{ margin: "6px 0 0", whiteSpace: "pre-wrap" }}>{existingReview.comment}</p>
                          </div>
                        ) : canReview ? (
                          <Button
                            type="primary"
                            onClick={() => {
                              setReviewTarget(item.laptop);
                              setRating(0);
                              setComment("");
                            }}
                          >
                            Đánh giá sản phẩm
                          </Button>
                        ) : (
                          <span style={{ color: "#64748b" }}>Có thể đánh giá sau khi đơn được thanh toán.</span>
                        )}
                      </article>
                    );
                  })}
                </div>

                {canReview && reviewTarget && (
                  <section style={{ marginTop: 20, padding: 16, background: "#f8fafc", borderRadius: 12 }}>
                    <h3>Đánh giá: {reviewTarget.name}</h3>
                    <div style={{ margin: "10px 0" }}>
                      <Rate value={rating} onChange={setRating} />
                      <span style={{ marginLeft: 10 }}>{rating}/5 sao</span>
                    </div>
                    <Input.TextArea
                      value={comment}
                      onChange={(event) => setComment(event.target.value)}
                      placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm..."
                      maxLength={1000}
                      showCount
                      autoSize={{ minRows: 3, maxRows: 6 }}
                    />
                    <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                      <Button
                        type="primary"
                        loading={createReviewMutation.isPending}
                        disabled={rating < 1 || comment.trim().length < 3}
                        onClick={() => createReviewMutation.mutate({
                          invoiceId: selectedInvoice._id,
                          laptopId: String(reviewTarget.id),
                          rating,
                          comment,
                        })}
                      >
                        Gửi đánh giá
                      </Button>
                      <Button onClick={() => setReviewTarget(null)}>Hủy</Button>
                    </div>
                  </section>
                )}
                {!reviewStatusQuery.isLoading && canReview && !reviewStatusQuery.data?.reviews?.length && !selectedInvoice.items.length && (
                  <Empty description="Đơn hàng không có sản phẩm để đánh giá." />
                )}
              </div>
            ) : (
              <p className="my-10">
                Vui lòng chọn một đơn hàng để xem chi tiết.
              </p>
            )}
          </Col>
        </Row>
      </Modal>
    </div>
  );
};

export default InvoiceList;
