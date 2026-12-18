import axios from "axios";

// Create an Axios instance with default configuration
const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api`,
  timeout: 5000, // Set a timeout (optional)
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("TOKEN");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

//   // Response Interceptor (Optional)
//   api.interceptors.response.use(
//     (response) => {
//       // Do something with response data (e.g., log it)
//       return response;
//     },
//     (error) => {
//       // Handle errors (e.g., logout if unauthorized)
//       if (error.response?.status === 401) {
//         // Redirect to login or clear session
//         console.log('Unauthorized access');
//       }
//       return Promise.reject(error);
//     }
//   );

export default api;
