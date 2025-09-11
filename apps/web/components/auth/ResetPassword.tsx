import { Button } from "../ui/button";
import { useState } from "react";
import { CardContent } from "../ui/card";
import { SubmitHandler, useForm } from "react-hook-form";
import { ErrorResponse } from "@/app/(auth)/types";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { useRouter } from "next/navigation";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Eye, EyeOff } from "lucide-react";

interface ResetInput {
  password: string;
  confirmPassword: string;
}

const resetPassword = ({ userEmail }: { userEmail: string }) => {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetInput>();
  const watchPassword = watch("password");
  const passwordRules = {
    required: "password is required",
    minLength: {
      value: 8,
      message: "password must be at least 8 characters",
    },
    pattern: {
      value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      message: "password must contain at least one lowercase letter, one uppercase letter, one number, and one special character",
    },
  };

  const confirmPasswordRules = {
    required: "password is required",
    validate: (value: string) => {
      if (value !== watchPassword) {
        return "password and confirm password do not match";
      }
      return true;
    },
  };
  const onSubmit: SubmitHandler<ResetInput> = data => {
    console.log("wtf");
    resetMutation.mutate({ email: userEmail, password: data.password });
  };
  const resetMutation = useMutation<any, ErrorResponse, { email: string; password: string }>({
    mutationFn: async data => {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/reset-user-password`,
        { email: data.email, newPassword: data.password },
        { withCredentials: true },
      );
      if (!res.data.success) {
        throw new Error(res.data.message);
      }
    },
    onSuccess: _ => {
      router.push("/signin");
    },
  });

  return (
    <CardContent className="space-y-6">
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        {/* Password Field */}
        <div className="space-y-2">
          <Label htmlFor="password" className="text-sm font-medium text-foreground">
            Password
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="password"
              className="pr-10 transition-all duration-200 focus:scale-[1.02] hover:border-primary/50"
              {...register("password", passwordRules)}
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
            </Button>
          </div>
          {errors && <p className="text-red-500 text-sm">{errors?.password?.message}</p>}
        </div>
        {/* Email Field */}
        <div className="space-y-2">
          <Label htmlFor="email" className="text-sm font-medium text-foreground">
            Confirm Password
          </Label>
          <Input
            id="confirmPassword"
            type="password"
            placeholder="confirm password"
            className="pr-10 transition-all duration-200 focus:scale-[1.02] hover:border-primary/50"
            {...register("confirmPassword", confirmPasswordRules)}
          />
          {errors && <p className="text-red-500 text-sm">{errors?.confirmPassword?.message}</p>}
        </div>

        {/*error */}
        {resetMutation?.isError && (
          <p className="text-sm text-red-500">{resetMutation.error.response?.data?.error || resetMutation.error.message}</p>
        )}
        {/* Submit Button */}
        <Button
          type="submit"
          className="w-full text-lg py-6 hover:scale-105 transition-transform duration-200"
          disabled={resetMutation.isPending}
        >
          {resetMutation.isPending ? "Logging in..." : "Log In"}
        </Button>
      </form>
    </CardContent>
  );
};

export default resetPassword;
