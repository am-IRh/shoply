import axiosInstance from "@/lib/axiosInstance";
import { useQuery } from "@tanstack/react-query";

// fetch user data
const fetchUser = async () => {
  const response = await axiosInstance.get("/auth/logged-in-user");
  return response.data.user;
};

export const useUser = () => {
  const {
    data: user,
    isLoading,
    isError,
    refetch,
  } = useQuery<{ id: string; email: string }>({
    queryKey: ["user"],
    queryFn: fetchUser,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  return { user, isLoading, isError, refetch };
};
