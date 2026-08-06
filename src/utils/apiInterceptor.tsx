import axios from "axios";

// import.meta.env.DEV is true only when running the Vite dev server
// (npm run dev) — a production build (what Netlify deploys) always gets
// the Render URL below. No runtime health-check/fallback: retrying failed
// requests against a second host risks double-submitting POST/PUT calls
// (e.g. scheduling a campaign, saving a push subscription) if the first
// one actually succeeded but the response was lost.
const baseURL = import.meta.env.DEV
    ? 'http://localhost:5008'                                // local dev API URL
    : (import.meta.env.VITE_BACKEND_URL || 'https://urlpt-api.onrender.com') // production API URL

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
