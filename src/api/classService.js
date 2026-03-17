// src/api/classService.js
import API from "./axios";

export const getClasses = async (params = {}) => {
  const { data } = await API.get("/classes", { params });
  return data;
};

export const getClass = async (id) => {
  const { data } = await API.get(`/classes/${id}`);
  return data;
};

export const createClass = async (classData) => {
  const { data } = await API.post("/classes", classData);
  return data;
};

export const updateClass = async (id, classData) => {
  const { data } = await API.put(`/classes/${id}`, classData);
  return data;
};

export const deleteClass = async (id) => {
  const { data } = await API.delete(`/classes/${id}`);
  return data;
};

export const enrollMember = async (classId, memberId) => {
  const { data } = await API.post(`/classes/${classId}/enroll`, { memberId });
  return data;
};

export const unenrollMember = async (classId, memberId) => {
  const { data } = await API.post(`/classes/${classId}/unenroll`, { memberId });
  return data;
};