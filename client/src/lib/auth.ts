import { apiRequest } from "./queryClient";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface CompanyRegistration {
  company: {
    name: string;
    cnpj: string;
    email: string;
    phone: string;
    address: string;
  };
  admin: {
    name: string;
    email: string;
    password: string;
  };
}

export async function login(credentials: LoginCredentials) {
  const response = await apiRequest("POST", "/api/auth/login", credentials);
  const data = await response.json();
  
  if (data.token) {
    localStorage.setItem("auth_token", data.token);
  }
  
  return data;
}

export async function registerCompany(registration: CompanyRegistration) {
  const response = await apiRequest("POST", "/api/companies", registration);
  const data = await response.json();
  
  if (data.token) {
    localStorage.setItem("auth_token", data.token);
  }
  
  return data;
}

export function logout() {
  localStorage.removeItem("auth_token");
  window.location.href = "/";
}

export function getAuthToken() {
  return localStorage.getItem("auth_token");
}

// Intercept requests to add auth token
const originalFetch = window.fetch;
window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const token = getAuthToken();
  
  if (token && typeof input === "string" && input.startsWith("/api")) {
    init = init || {};
    init.headers = {
      ...init.headers,
      Authorization: `Bearer ${token}`,
    };
  }
  
  return originalFetch(input, init);
};
