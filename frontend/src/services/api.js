import axios from "axios";
import { auth } from "./FirebaseConfig";

const api = axios.create({ baseURL: import.meta.env.VITE_APP_BACKEND_URL });

// The backend identifies the user from this token
api.interceptors.request.use(async (config) => {
  const token = await auth.currentUser?.getIdToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
