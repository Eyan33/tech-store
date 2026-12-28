import axios from "axios";

const baseURL = "http://127.0.0.1:3004/api";

const publicClient = axios.create({
  baseURL,
});

publicClient.interceptors.request.use(async config => {
  const headers = { "Content-Type": "application/json" };
  // Signing out removes these keys, so the token is dropped with them.
  const signedIn = localStorage.getItem("idUser") !== null || localStorage.getItem("admin") === "true";
  const token = localStorage.getItem("token");
  if (signedIn && token) headers.Authorization = `Bearer ${token}`;
  else if (!signedIn) localStorage.removeItem("token");
  return {
    ...config,
    headers
  };
});

publicClient.interceptors.response.use((response) => {
  if (response && response.data) return response.data;
  return response;
}, (err) => {
  throw err.response.data;
});

export default publicClient;
