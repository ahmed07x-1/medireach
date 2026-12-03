import { API_BASE_URL } from "../config/api";
const API_BASE = API_BASE_URL;

export type AdminUserRole =
  | "DONOR"
  | "NGO_CLINIC"
  | "VERIFIER"
  | "ADMIN";

export type AdminUserStatus =
  | "ACTIVE"
  | "INACTIVE"
  | "PENDING"
  | "REJECTED";

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: AdminUserRole;
  status: AdminUserStatus;
  createdAt?: string | null;
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {

  const token =
    localStorage.getItem("token");

  if (!token) {
    throw new Error(
      "Your session has expired. Please login again."
    );
  }

  const headers =
    new Headers(options.headers);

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
      `${API_BASE}${path}`,
      {
        ...options,
        headers,
      }
    );

  } catch (error) {

    console.error(
      "Admin API connection error:",
      error
    );

    throw new Error(
      "Unable to connect to the API Gateway on port 8081."
    );
  }

  if (response.status === 401) {

    throw new Error(
      "Your session has expired. Please login again."
    );
  }

  const text =
    await response.text();

  if (!response.ok) {

    let message =
      `Request failed with status ${response.status}`;

    if (text) {

      try {

        const parsed =
          JSON.parse(text) as {
            message?: string;
            error?: string;
          };

        message =
          parsed.message ||
          parsed.error ||
          text;

      } catch {

        message = text;
      }
    }

    throw new Error(message);
  }

  if (!text) {
    return undefined as T;
  }

  return JSON.parse(text) as T;
}

// =====================================================
// ADMIN API
// =====================================================

export const adminApi = {

  // -----------------------------------------------
  // GET ALL USERS FROM DATABASE
  // -----------------------------------------------

  getUsers: () =>
    request<AdminUser[]>(
      "/api/admin/users"
    ),

  // -----------------------------------------------
  // UPDATE USER STATUS
  // -----------------------------------------------

  updateUserStatus: (
    userId: number,
    status: AdminUserStatus
  ) =>
    request<AdminUser>(
      `/api/admin/users/${userId}/status`,
      {
        method: "PUT",
        body: JSON.stringify({
          status,
        }),
      }
    ),
};