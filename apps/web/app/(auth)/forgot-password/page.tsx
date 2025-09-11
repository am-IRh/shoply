"use client";
import { useState } from "react";
import ForgotPasswordForm from "@/components/auth/forgotPasswordForm";
import AuthOtp from "@/components/auth/AuthOtp";
import AuthResetPassword from "@/components/auth/ResetPassword";

interface InputType {
  email: string;
  password: string;
}

const SigninForm = () => {
  const [userEmail, setUserEmail] = useState<string>();
  const [steps, setSteps] = useState<"email" | "otp" | "reset">("email");
  console.log(steps);
  function handleCallback(type: string, data: any) {
    if (type === "success") {
      setSteps("reset");
    }
  }
  switch (steps) {
    case "email":
      return <ForgotPasswordForm setUserEmail={setUserEmail} setSteps={() => setSteps("otp")} />;
    case "otp":
      return <AuthOtp email={userEmail!} verifyEndpoint="verify-forgot-password-user" onSuccess={() => setSteps("reset")} />;
    case "reset":
      return <AuthResetPassword userEmail={userEmail!} />;
  }
};

export default SigninForm;
