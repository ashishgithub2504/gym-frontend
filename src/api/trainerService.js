// src/api/trainerService.js
import API from "./axios";

export const getTrainers = async () => {
  const { data } = await API.get("/trainers");
  return data;
};

export const getTrainer = async (id) => {
  const { data } = await API.get(`/trainers/${id}`);
  return data;
};

export const createTrainer = async (trainerData) => {
  const { data } = await API.post("/trainers", trainerData);
  return data;
};

export const updateTrainer = async (id, trainerData) => {
  const { data } = await API.put(`/trainers/${id}`, trainerData);
  return data;
};

export const deleteTrainer = async (id) => {
  const { data } = await API.delete(`/trainers/${id}`);
  return data;
};

export const assignTrainer = async (trainerId, memberId) => {
  const { data } = await API.post(`/trainers/${trainerId}/assign`, { memberId });
  return data;
};

export const rateTrainer = async (trainerId, rating) => {
  const { data } = await API.post(`/trainers/${trainerId}/rate`, { rating });
  return data;
};