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

export const API_BASE_URL = "http://localhost:8081";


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