const API = "http://localhost:5000/api";
const token = () => localStorage.getItem("token");

export const get = (path) =>
  fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${token()}` } }).then(r => r.json());

export const post = (path, body) =>
  fetch(`${API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
    body: JSON.stringify(body)
  }).then(r => r.json());