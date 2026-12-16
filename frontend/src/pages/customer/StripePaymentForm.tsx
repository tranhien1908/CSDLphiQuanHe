import React, { useState } from "react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { Button, message } from "antd";

const StripePaymentForm = ({
  clientSecret,
  invoiceId,
  user,
  onPaymentSuccess,
}: any) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      message.error("Stripe chưa sẵn sàng, vui lòng thử lại sau!");
      return;
    }

    const cardElement = elements.getElement(CardElement);

    if (!cardElement) {
      message.error("Không tìm thấy phần tử thẻ. Vui lòng thử lại.");
      return;
    }

    setIsProcessing(true);

    const { error, paymentIntent } = await stripe.confirmCardPayment(
      clientSecret,
      {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: user.name,
            email: user.email,
          },
        },
      }
    );

    setIsProcessing(false);

    if (error) {
      message.error(`Thanh toán thất bại: ${error.message}`);
    } else if (paymentIntent?.status === "succeeded") {
      message.success("Thanh toán thành công!");
      onPaymentSuccess(invoiceId);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <CardElement />
      <Button
        htmlType="submit"
        size="large"
        style={{ width: 200, marginTop: 20 }}
        type="primary"
        disabled={isProcessing || !stripe || !elements}
      >
        Hoàn tất thanh toán
      </Button>
    </form>
  );
};

export default StripePaymentForm;
