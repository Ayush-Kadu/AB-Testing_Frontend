import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5006'        // Get the token from local storage (or state management)

// Create an Axios instance
const apiCall = axios.create({
    baseURL : `${baseURL}/api`,
    headers: {
        "Content-Type": "application/json",
    },
});

apiCall.interceptors.request.use(
    (config) => {
        const authToken = localStorage.getItem('authToken')
        // Request interceptor
        
    if (authToken) {
      config.headers.Authorization = `Bearer ${authToken}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiCall.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    // Handle unauthorized errors (e.g., token expiration)
    if (error.response?.status === 401) {
        const currentPath = window.location.pathname;
        if (currentPath !== "/") {
          window.location.href = "/"; // Redirect to login page
        } else {
          console.log("Already at home page, not redirecting");
        }
    }

    return Promise.reject(error);
  }
);

export default apiCall;
