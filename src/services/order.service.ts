import api from "../lib/axios";
import type { OrderPayload, OrderResponse, TrackedOrder } from "../types";

export const createOrder = async (
  payload: OrderPayload,
): Promise<OrderResponse> => {
  const { data } = await api.post("/orders", payload);
  return data.data;
};

export const verifyPayment = async (
  reference: string,
): Promise<TrackedOrder> => {
  const { data } = await api.get(`/orders/verify/${reference}`);
  return data.data;
};

export const trackOrder = async (
  orderNumber: string,
): Promise<TrackedOrder> => {
  const { data } = await api.get(`/orders/track/${orderNumber}`);
  return data.data;
};

// Loads an order. If it still looks unpaid, asks the server to check with
// Paystack, in case the payment notification never arrived.
export const trackOrderAndCheckPayment = async (
  orderNumber: string,
): Promise<TrackedOrder> => {
  const order = await trackOrder(orderNumber);
  if (order.paymentStatus !== "pending") return order;
  try {
    return await verifyPayment(orderNumber);
  } catch {
    return order; // not paid yet
  }
};
