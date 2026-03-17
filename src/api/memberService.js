// src/api/memberService.js
import API from "./axios";

export const getMembers = async (params = {}) => {
  const { data } = await API.get("/members", { params });
  return data;
};

export const getMember = async (id) => {
  const { data } = await API.get(`/members/${id}`);
  return data;
};

export const createMember = async (memberData) => {
  const { data } = await API.post("/members", memberData);
  return data;
};

export const updateMember = async (id, memberData) => {
  const { data } = await API.put(`/members/${id}`, memberData);
  return data;
};

export const deleteMember = async (id) => {
  const { data } = await API.delete(`/members/${id}`);
  return data;
};

export const updateMemberStatus = async (id, status) => {
  const { data } = await API.patch(`/members/${id}/status`, { status });
  return data;
};

// ✅ Upload member profile photo
export const uploadMemberPhoto = async (id, file) => {
  const formData = new FormData();
  formData.append("photo", file);
  const { data } = await API.post(`/members/${id}/photo`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

// ✅ Remove member profile photo
export const deleteMemberPhoto = async (id) => {
  const { data } = await API.delete(`/members/${id}/photo`);
  return data;
};

export const getMemberStats = async () => {
  const { data } = await API.get("/members/stats/summary");
  return data;
};