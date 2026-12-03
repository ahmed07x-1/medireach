import { API_BASE_URL } from "../config/api";
// src/api/ngoApi.ts

// ============================================================
// API BASE URL
// ============================================================

export const API_BASE = API_BASE_URL;

// ============================================================
// DONATION
// ============================================================

export interface Donation {
  id: number;

  medicineName: string;
  category: string;
  quantity: number;

  expiryDate: string;

  photoUrl?: string | null;

  location: string;

  description?: string | null;

  status: string;

  verificationNote?: string | null;

  createdAt: string;

  donorId: number;

  verifiedById?: number | null;

  reviewedAt?: string | null;

  ngoId?: number | null;

  acceptedAt?: string | null;

  collectedAt?: string | null;

  distributedAt?: string | null;
}

// ============================================================
// REQUIREMENT
// ============================================================

export interface Requirement {
  id: number;

  ngoId: number;

  medicineName: string;

  category: string;

  quantity: number;

  priority: "HIGH" | "MEDIUM" | "LOW";

  notes?: string | null;

  status: "ACTIVE" | "PAUSED";

  createdAt: string;

  updatedAt: string;
}

// ============================================================
// NGO PROFILE
// ============================================================

export interface NgoProfile {
  userId: number;

  name: string;

  email: string;

  phone: string;

  organizationName: string;

  registrationNumber: string;

  organizationType: string;

  location: string;

  verificationDocument?: string | null;
}

// ============================================================
// NGO PROFILE UPDATE
// ============================================================

export interface NgoProfileUpdateRequest {
  name: string;

  phone: string;

  organizationName: string;

  registrationNumber: string;

  organizationType: string;

  location: string;
}

// ============================================================
// REQUIREMENT REQUEST
// ============================================================

export interface RequirementRequest {
  medicineName: string;

  category: string;

  quantity: number;

  priority: "HIGH" | "MEDIUM" | "LOW";

  notes: string;

  status?: "ACTIVE" | "PAUSED";
}

// ============================================================
// COMMON API REQUEST FUNCTION
// ============================================================

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error(
      "You are not logged in. Please login again."
    );
  }

  const headers = new Headers(options.headers);

  headers.set(
    "Accept",
    "application/json"
  );

  headers.set(
    "Authorization",
    `Bearer ${token}`
  );

  if (options.body) {
    headers.set(
      "Content-Type",
      "application/json"
    );
  }

  let response: Response;

  try {
    response = await fetch(
      `${API_BASE}/api/ngo${path}`,
      {
        ...options,
        headers,
      }
    );
  } catch (error) {
    console.error(
      "NGO API connection error:",
      error
    );

    throw new Error(
      "Unable to connect to the API Gateway on port 8081. Make sure the API Gateway is running on port 8081 and the Spring Boot backend is running on port 8080."
    );
  }

  // ==========================================================
  // AUTHORIZATION ERRORS
  // ==========================================================

  if (response.status === 401) {
    throw new Error(
      "Your session has expired. Please login again."
    );
  }

  if (response.status === 403) {
    throw new Error(
      "You do not have NGO/Clinic access."
    );
  }

  // ==========================================================
  // OTHER BACKEND ERRORS
  // ==========================================================

  if (!response.ok) {
    const text = await response.text();

    let message =
      `Request failed with status ${response.status}`;

    if (text) {
      message = text;

      try {
        const parsed = JSON.parse(text) as {
          message?: string;
          error?: string;
        };

        message =
          parsed.message ||
          parsed.error ||
          text;
      } catch {
        // Backend returned plain text.
      }
    }

    throw new Error(message);
  }

  // ==========================================================
  // NO CONTENT
  // ==========================================================

  if (response.status === 204) {
    return undefined as T;
  }

  // ==========================================================
  // JSON RESPONSE
  // ==========================================================

  return response.json() as Promise<T>;
}

// ============================================================
// NGO API
// ============================================================

export const ngoApi = {

  // ----------------------------------------------------------
  // PROFILE
  // ----------------------------------------------------------

  getProfile: () =>
    request<NgoProfile>(
      "/profile"
    ),

  updateProfile: (
    body: NgoProfileUpdateRequest
  ) =>
    request<NgoProfile>(
      "/profile",
      {
        method: "PUT",

        body: JSON.stringify(body),
      }
    ),

  // ----------------------------------------------------------
  // AVAILABLE DONATIONS
  // ----------------------------------------------------------

  getAvailableDonations: () =>
    request<Donation[]>(
      "/donations"
    ),

  // ----------------------------------------------------------
  // SINGLE DONATION
  // ----------------------------------------------------------

  getDonation: (
    id: number
  ) =>
    request<Donation>(
      `/donations/${id}`
    ),

  // ----------------------------------------------------------
  // MY DONATIONS
  // ----------------------------------------------------------

  getMyDonations: () =>
    request<Donation[]>(
      "/my-donations"
    ),

  // ----------------------------------------------------------
  // ACCEPT DONATION
  // ----------------------------------------------------------

  acceptDonation: (
    id: number
  ) =>
    request<Donation>(
      `/donations/${id}/accept`,
      {
        method: "PUT",
      }
    ),

  // ----------------------------------------------------------
  // DECLINE DONATION
  // ----------------------------------------------------------

  declineDonation: (
    id: number,
    reason?: string
  ) =>
    request<Donation>(
      `/donations/${id}/reject`,
      {
        method: "PUT",

        body: JSON.stringify({
          reason:
            reason?.trim() ||
            "NGO declined this donation",
        }),
      }
    ),

  // ----------------------------------------------------------
  // COLLECT DONATION
  // ----------------------------------------------------------

  collectDonation: (
    id: number
  ) =>
    request<Donation>(
      `/donations/${id}/collect`,
      {
        method: "PUT",
      }
    ),

  // ----------------------------------------------------------
  // DISTRIBUTE DONATION
  // ----------------------------------------------------------

  distributeDonation: (
    id: number
  ) =>
    request<Donation>(
      `/donations/${id}/distribute`,
      {
        method: "PUT",
      }
    ),

  // ----------------------------------------------------------
  // REQUIREMENTS
  // ----------------------------------------------------------

  getRequirements: () =>
    request<Requirement[]>(
      "/requirements"
    ),

  // ----------------------------------------------------------
  // CREATE REQUIREMENT
  // ----------------------------------------------------------

  createRequirement: (
    body: RequirementRequest
  ) =>
    request<Requirement>(
      "/requirements",
      {
        method: "POST",

        body: JSON.stringify(body),
      }
    ),

  // ----------------------------------------------------------
  // UPDATE REQUIREMENT
  // ----------------------------------------------------------

  updateRequirement: (
    id: number,
    body: RequirementRequest
  ) =>
    request<Requirement>(
      `/requirements/${id}`,
      {
        method: "PUT",

        body: JSON.stringify(body),
      }
    ),
};

// ============================================================
// DATE FORMAT
// ============================================================

export function formatDate(
  value?: string | null
): string {
  if (!value) {
    return "—";
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return "—";
  }

  return date.toLocaleString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  );
}

// ============================================================
// DATE ONLY FORMAT
// ============================================================

export function formatDateOnly(
  value?: string | null
): string {
  if (!value) {
    return "—";
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return "—";
  }

  return date.toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
}