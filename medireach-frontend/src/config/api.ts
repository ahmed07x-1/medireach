// ============================================================
// MediReach API Configuration
// ============================================================

// All frontend API requests go through the API Gateway.
// The gateway runs on port 8081.
//
// Frontend
//    ↓
// API Gateway :8081
//    ↓
// MediReach Backend :8080

// Set VITE_API_BASE_URL when deploying; localhost is used otherwise.
export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8081"
).replace(/\/+$/, "");


// ============================================================
// JWT HEADERS
// ============================================================

export const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  return {
    "Content-Type": "application/json",
    ...(token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {}),
  };
};


// ============================================================
// AUTH HEADER ONLY
// Useful for GET requests
// ============================================================

export const getTokenHeaders = () => {
  const token = localStorage.getItem("token");

  return {
    ...(token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {}),
  };
};