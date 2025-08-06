// Removed apiRequest import - using native fetch instead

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
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
    credentials: "include",
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`${response.status}: ${errorText}`);
  }
  
  const data = await response.json();
  
  if (data.token) {
    localStorage.setItem("auth_token", data.token);
  }
  
  return data;
}

export async function registerCompany(registration: CompanyRegistration) {
  const response = await fetch("/api/companies", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(registration),
    credentials: "include",
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`${response.status}: ${errorText}`);
  }
  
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
