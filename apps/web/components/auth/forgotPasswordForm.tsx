import axios from "axios";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { SubmitHandler, useForm } from "react-hook-form";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ErrorResponse } from "@/app/(auth)/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ForgotPasswordForm = ({ setUserEmail, setSteps }: { setUserEmail: (value: string) => void; setSteps: (value: string) => void }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ email: string }>();

  const forgotPasswordMutation = useMutation<any, ErrorResponse, { email: string }>({
    mutationFn: async data => {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/forgot-password-user`, data);
      return res.data;
    },
    onSuccess: (data, { email }) => {
      setUserEmail(email);
      setSteps("otp");
    },
  });
  const onSubmit: SubmitHandler<{ email: string }> = data => {
    forgotPasswordMutation.mutate({ email: data.email });
  };
  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      {/* Reset Password */}
      <Card className="animate-fade-in-up animate-delay-100 hover:shadow-lg hover:shadow-primary/10 transition-all duration-300">
        <CardHeader className="space-y-1 pb-4">
          <CardTitle className="text-center text-xl">Reset Your Password</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
            {/* Email Field */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-foreground">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                className="transition-all duration-200 focus:scale-[1.02] hover:border-primary/50"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: "Invalid email address",
                  },
                })}
              />
              {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
            </div>
            {/*error */}
            {forgotPasswordMutation?.isError && (
              <p className="text-sm text-red-500">
                {forgotPasswordMutation.error.response?.data?.error || forgotPasswordMutation.error.message}
              </p>
            )}
            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full text-lg py-6 hover:scale-105 transition-transform duration-200"
              disabled={forgotPasswordMutation.isPending}
            >
              submit
            </Button>
          </form>
          {/* Sign In Link */}
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              go back to?{" "}
              <Link href="/signin" className="text-primary hover:underline font-medium transition-colors duration-200">
                login
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="text-center text-xs text-muted-foreground animate-fade-in-up animate-delay-200">
        <p>© 2025 Shoply. All rights reserved.</p>
      </div>
    </div>
  );
};

export default ForgotPasswordForm;
