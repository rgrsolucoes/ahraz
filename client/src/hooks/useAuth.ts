import { useQuery } from "@tanstack/react-query";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  companyId: string;
}

interface Company {
  id: string;
  name: string;
  cnpj?: string;
  email?: string;
  phone?: string;
  address?: string;
}

interface AuthResponse {
  user: User;
  company: Company;
}

export function useAuth() {
  const { data, isLoading, error } = useQuery<AuthResponse | null>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  return {
    user: data?.user,
    company: data?.company,
    isLoading,
    isAuthenticated: !!data?.user,
    error,
  };
}
