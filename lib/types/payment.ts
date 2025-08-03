export type Payment = {
  id: number;
  userId: number;
  type: string;
  amount: string;
  transactionId: string;
  gatewayOrderId: string;
  gatewayPaymentId: string;
  status: "STARTED" | "COMPLETED" | "FAILED" | "REFUNDED";
  createdAt: string;
  updatedAt: string;
  completedAt: string;
};

export type PaymentCreate = {
  plan: "Starter" | "Basic" | "Edge" | "Prime";
};

export type VerifyPayment = {
  gatewayPaymentId: string;
  gatewayOrderId: string;
  signature: string;
};
