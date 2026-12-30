import axios from "axios";

const isProd = window.location.hostname !== "localhost";

const axiosClient = axios.create({
  baseURL: isProd
    ? "https://docchatbackend-7lnb.onrender.com" // change after deploying
    : "http://localhost:3000",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export default axiosClient;
