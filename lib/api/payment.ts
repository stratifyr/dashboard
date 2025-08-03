import { serverFetch } from "@/lib/api/utils/serverFetch";
import { Payment, PaymentCreate, VerifyPayment } from "@/lib/types/payment";

export async function postPayment(
  payload: PaymentCreate,
): Promise<Payment | null> {
  return await serverFetch("/api/account-service/payments", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export async function verifyPayment(
  paymentId: number,
  payload: VerifyPayment,
): Promise<Payment | null> {
  return await serverFetch(
    `/api/account-service/payments/${paymentId}/verify`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );
}
