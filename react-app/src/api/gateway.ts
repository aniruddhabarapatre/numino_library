import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000", // Node Gateway
});

export default api;
