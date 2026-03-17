// src/api/authService.js
import API from "./axios";

export const login = async (email, password) => {
  const { data } = await API.post("/auth/login", { email, password });
  if (data.success) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
  }
  return data;
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "/login";
};

export const getMe = async () => {
  const { data } = await API.get("/auth/me");
  return data;
};

export const getStoredUser = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};

export const isLoggedIn = () => !!localStorage.getItem("token");