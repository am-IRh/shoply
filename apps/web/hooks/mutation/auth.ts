import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { ErrorResponse } from "@/app/(auth)/types";

interface VerifyOTPRequest {
  email: string;
  otp: string;
}

interface SignupRequest {
  name: string;
  password: string;
  email: string;
}

interface VerifyOTPMutationOptions {
  endpoint?: string;
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const useSignupMutation = (onSuccess?: (data: any, variables: SignupRequest) => void) => {
  return useMutation<any, ErrorResponse, SignupRequest>({
    mutationFn: async data => {
      const res = await axios.post(`${API_URL}/auth/send-otp`, data);
      if (!res.data.success) throw new Error("failed to send OTP");
      return res.data;
    },
    onSuccess: (data, variables) => {
      onSuccess?.(data, variables);
    },
  });
};

export const useVerifyOTPMutation = ({ endpoint = "verify-user", onSuccess, onError }: VerifyOTPMutationOptions = {}) => {
  return useMutation<any, ErrorResponse, VerifyOTPRequest>({
    mutationFn: async ({ email, otp }) => {
      const response = await axios.post(`${API_URL}/auth/${endpoint}`, {
        email,
        otp,
      });

      if (!response.data.success) throw new Error("OTP verification failed");
      return response.data;
    },
    onSuccess(data) {
      onSuccess?.(data);
    },
    onError(error) {
      let errorMessage = "Verification failed";

      if (error.response?.data?.details === "NO_PENDING_REGISTRATION") {
        errorMessage = "INVALID_SESSION";
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.message) {
        errorMessage = error.message;
      }
      onError?.(errorMessage);
    },
    retry: false,
  });
};

// Resend OTP Mutation
interface ResendOTPRequest {
  email: string;
}

interface ResendOTPMutationOptions {
  endpoint?: string;
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
}

export const useResendOTPMutation = ({ endpoint = "forgot-password-user", onSuccess, onError }: ResendOTPMutationOptions = {}) => {
  return useMutation<any, ErrorResponse, ResendOTPRequest>({
    mutationFn: async ({ email }) => {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/${endpoint}`, { email });

      if (response.status !== 200) {
        throw new Error("Failed to resend OTP");
      }

      return response.data;
    },
    onSuccess: data => {
      onSuccess?.(data);
    },
    onError: error => {
      const errorMessage = error.response?.data?.error || error.message || "Failed to resend code";
      onError?.(errorMessage);
    },
  });
};
