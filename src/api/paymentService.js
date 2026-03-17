// src/api/paymentService.js
import API from "./axios";

export const getPayments = async (params = {}) => {
  const { data } = await API.get("/payments", { params });
  return data;
};

export const getPayment = async (id) => {
  const { data } = await API.get(`/payments/${id}`);
  return data;
};

export const createPayment = async (paymentData) => {
  const { data } = await API.post("/payments", paymentData);
  return data;
};

// ✅ Edit an existing payment
export const updatePayment = async (id, paymentData) => {
  const { data } = await API.put(`/payments/${id}`, paymentData);
  return data;
};

// ✅ Delete a payment
export const deletePayment = async (id) => {
  const { data } = await API.delete(`/payments/${id}`);
  return data;
};

export const updatePaymentStatus = async (id, status) => {
  const { data } = await API.patch(`/payments/${id}/status`, { status });
  return data;
};

export const getRevenueStats = async () => {
  const { data } = await API.get("/payments/stats/revenue");
  return data;
};

export const getOverdueMembers = async () => {
  const { data } = await API.get("/payments/stats/overdue");
  return data;
};