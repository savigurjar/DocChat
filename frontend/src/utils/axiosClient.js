import axios from "axios";

// In production the page and the API come from the same address, so "/api" is enough.
// While developing, the API runs on its own port.
const axiosClient = axios.create({
  baseURL: import.meta.env.DEV ? "http://localhost:3000/api" : "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export default axiosClient;
