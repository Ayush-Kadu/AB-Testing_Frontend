import axios from "axios";

// const baseURL = 'https://urlpt-api.onrender.com'        // Production API URL
const baseURL = 'https://urlpt-api.onrender.com'        // local API URL

// Create an Axios instance
const apiCall = axios.create({
    baseURL : `${baseURL}/api`,
    headers: {
        "Content-Type": "application/json",
    },
    timeout: 300000, // 5 minutes timeout for long-running requests
});

apiCall.interceptors.request.use(
    (config) => {
        const authToken = localStorage.getItem('authToken')
        // Request interceptor
        
        if (authToken) {
            config.headers.Authorization = `Bearer ${authToken}`;
        }

        // Don't set Content-Type for FormData (let browser set it automatically)
        if (config.data instanceof FormData) {
            delete config.headers['Content-Type'];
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
        const authPages = ['/', '/signup', '/login', '/forgot-password', '/reset-password'];
        
        // Don't redirect if we're already on an auth page
        if (!authPages.includes(currentPath)) {
          console.log('🔒 Unauthorized access, redirecting to login page');
          window.location.href = "/"; // Redirect to login page
        } else {
          console.log("Already on auth page, not redirecting");
        }
    }

    return Promise.reject(error);
  }
);

export default apiCall;
