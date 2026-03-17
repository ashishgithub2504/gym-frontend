// src/api/attendanceService.js
import API from "./axios";

export const getAttendance = async (params = {}) => {
  const { data } = await API.get("/attendance", { params });
  return data;
};

// Mark single member attendance
export const markAttendance = async (memberId, type = "gym", classId = null) => {
  const { data } = await API.post("/attendance", { memberId, type, classId });
  return data;
};

// Mark attendance for multiple members at once
export const markBulkAttendance = async (memberIds, type = "gym", date = null) => {
  const { data } = await API.post("/attendance/bulk", {
    memberIds,
    type,
    date: date || new Date().toISOString().split("T")[0],
  });
  return data;
};

// Record check-out
export const checkOut = async (attendanceId) => {
  const { data } = await API.patch(`/attendance/${attendanceId}/checkout`);
  return data;
};

// Monthly stats for charts
export const getMonthlyStats = async (year, month) => {
  const { data } = await API.get("/attendance/stats/monthly", { params: { year, month } });
  return data;
};

// Attendance % for a specific member
export const getMemberAttendancePercentage = async (memberId, year, month) => {
  const { data } = await API.get(`/attendance/member/${memberId}/percentage`, {
    params: { year, month },
  });
  return data;
};