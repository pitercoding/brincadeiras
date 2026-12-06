import axios from "axios";

/* Backend URL: read from the VITE_BACKEND_URL environment variable */
const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
});

/* Admin key (kept in the browser session only), sent on PUT/DELETE. */
export const ADMIN_KEY_STORAGE = "adminKey";

/* Age ranges offered by the filters and forms (stored as "min-max"). */
export const AGE_RANGES = ["0-2", "2-4", "4-6", "6-8", "8-10", "10-14"];

api.interceptors.request.use((config) => {
  const method = (config.method || "get").toLowerCase();
  const key = sessionStorage.getItem(ADMIN_KEY_STORAGE);
  if (key && (method === "put" || method === "delete")) {
    config.headers["X-Admin-Key"] = key;
  }
  return config;
});

/* Asks the backend to generate an activity with AI (the result is not saved). */
export const generateActivity = async (data) => {
  try {
    const response = await api.post("/activities/generate", data);
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message ||
        `Failed to generate activity with AI: ${error.message}`
    );
  }
};

export default api;
