// src/api/planService.js
import API from "./axios";

// Get all plans
export const getPlans = async (activeOnly = false) => {
  const { data } = await API.get("/membership-plans", {
    params: activeOnly ? { activeOnly: "true" } : {},
  });
  return data; // { success, count, data: [] }
};

// Get single plan
export const getPlan = async (id) => {
  const { data } = await API.get(`/membership-plans/${id}`);
  return data;
};

// Create plan
export const createPlan = async (planData) => {
  const { data } = await API.post("/membership-plans", planData);
  return data;
};

// Update plan
export const updatePlan = async (id, planData) => {
  const { data } = await API.put(`/membership-plans/${id}`, planData);
  return data;
};

// Delete plan
export const deletePlan = async (id) => {
  const { data } = await API.delete(`/membership-plans/${id}`);
  return data;
};

// Toggle active/inactive
export const togglePlan = async (id) => {
  const { data } = await API.patch(`/membership-plans/${id}/toggle`);
  return data;
};

// Get expiring members alert
export const getExpiringAlerts = async (days = 7) => {
  const { data } = await API.get("/membership-plans/alerts/expiring", {
    params: { days },
  });
  return data;
};
