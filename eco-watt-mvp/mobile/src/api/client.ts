import axios from "axios";

// Заменить на IP компьютера, например:
// http://192.168.1.10:8000
export const API_URL = "http://192.168.10.6:8000";

export const api = axios.create({
  baseURL: API_URL,
  timeout: 8000,
});
