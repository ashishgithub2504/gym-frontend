// src/api/reportService.js
import API from "./axios";

export const getDashboardData = async () => {
  const { data } = await API.get("/reports/dashboard");
  return data;
};

export const getMemberReport = async (params = {}) => {
  const { data } = await API.get("/reports/members", { params });
  return data;
};

export const getAttendanceReport = async (params = {}) => {
  const { data } = await API.get("/reports/attendance", { params });
  return data;
};