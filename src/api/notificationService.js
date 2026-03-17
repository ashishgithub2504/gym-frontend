// src/api/notificationService.js
import API from "./axios";

export const getNotifications = async (params = {}) => {
  const { data } = await API.get("/notifications", { params });
  return data;
};

export const sendNotification = async (notifData) => {
  const { data } = await API.post("/notifications/send", notifData);
  return data;
};

export const markAsRead = async (id) => {
  const { data } = await API.patch(`/notifications/${id}/read`);
  return data;
};

export const deleteNotification = async (id) => {
  const { data } = await API.delete(`/notifications/${id}`);
  return data;
};