import axios from "axios";

// In production the frontend is served from the same origin as the API
// In development it proxies to localhost:5000
const BASE = process.env.REACT_APP_API_URL || "";

const API          = axios.create({ baseURL: `${BASE}/api/expenses` });
export const AUTH_API      = axios.create({ baseURL: `${BASE}/api/auth` });
export const SETTINGS_API  = axios.create({ baseURL: `${BASE}/api/settings` });

const attachToken = (config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
};

API.interceptors.request.use(attachToken);
SETTINGS_API.interceptors.request.use(attachToken);

export default API;
