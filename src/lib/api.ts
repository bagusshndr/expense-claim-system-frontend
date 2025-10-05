import axios from "axios";
import { auth } from "./auth";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE,
});

api.interceptors.request.use((config) => {
  const t = auth.token();
  if (t) config.headers.Authorization = `Bearer ${t}`;
  return config;
});
