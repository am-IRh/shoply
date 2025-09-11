"use client";
import { useState } from "react";
import AuthOtp from "@/components/auth/AuthOtp";
import SignupForm from "@/components/auth/SignupForm";

export default function SignUpPage() {
  const [email, setEmail] = useState("");

  // Set email and go to OTP
  const handleSetEmail = (userEmail: string) => {
    setEmail(userEmail);
  };
  // OTP Error - go back to signup
  const handleOtpError = (error: string) => {
    console.log(error); // Clear email to go back to signup
  };

  return email ? <AuthOtp email={email} onError={handleOtpError} /> : <SignupForm setEmail={handleSetEmail} />;
}
