"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { ErrorResponse } from "@/app/(auth)/types";
import { useRouter, useSearchParams } from "next/navigation";
import { useResendOTPMutation, useVerifyOTPMutation } from "@/hooks/mutation/auth";

interface AuthOtpProps {
  email: string;
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
  verifyEndpoint?: string;
  resendEndpoint?: string;
  successRedirect?: string;
}

const OTP_LENGTH = 4;
const TIMER_DURATION = 300; // 5 minutes
const RESEND_COOLDOWN = 30; // 30 seconds before can resend

export default function AuthOtp({
  email,
  onSuccess,
  onError,
  verifyEndpoint = "verify-user",
  resendEndpoint = "send-otp",
  successRedirect = "/",
}: AuthOtpProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // State management
  const [timeLeft, setTimeLeft] = useState(TIMER_DURATION);
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [resendCooldown, setResendCooldown] = useState(0);
  const [attempts, setAttempts] = useState(0);

  // Refs
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const timerRef = useRef<NodeJS.Timeout>();
  const resendTimerRef = useRef<NodeJS.Timeout>();

  // Auto focus first input
  useEffect(() => {
    const timer = setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (timeLeft <= 0) return;

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [timeLeft]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;

    resendTimerRef.current = setInterval(() => {
      setResendCooldown(prev => {
        if (prev <= 1) {
          clearInterval(resendTimerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (resendTimerRef.current) {
        clearInterval(resendTimerRef.current);
      }
    };
  }, [resendCooldown]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (resendTimerRef.current) clearInterval(resendTimerRef.current);
    };
  }, []);
  // handle OTP input change
  const handleOtpChange = (index: number, value: string) => {
    // only allow digits
    const cleanValue = value.replace(/\D/g, "");
    setOtp(prev => {
      const newOtp = [...prev];
      newOtp[index] = cleanValue;
      return newOtp;
    });

    // Auto focus next input
    if (cleanValue && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };
  // handle backspace and navigation
  const handleKeyDown = useCallback(
    (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Backspace") {
        if (!otp[index] && index > 0) {
          // move to previous input if current is empty
          inputRefs.current[index - 1]?.focus();
        } else {
          // clear current input
          setOtp(prev => {
            const newOtp = [...prev];
            newOtp[index] = "";
            return newOtp;
          });
        }
      } else if (e.key === "ArrowLeft" && index > 0) {
        inputRefs.current[index - 1]?.focus();
      } else if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    },
    [otp],
  );
  //  handle paste
  const handlePaste = useCallback((e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);

    if (pastedData) {
      const newOtp = Array(OTP_LENGTH).fill("");
      for (let i = 0; i < pastedData.length; i++) {
        newOtp[i] = pastedData[i];
      }
      setOtp(newOtp);

      // Focus the next empty input or last input
      const nextIndex = Math.min(pastedData.length, OTP_LENGTH - 1);
      inputRefs.current[nextIndex]?.focus();

      setOtp(newOtp);
    }
  }, []);

  // success handler
  const handleSuccess = useCallback(
    (data: any) => {
      if (onSuccess) {
        onSuccess(data);
      } else {
        router.push(successRedirect);
      }
    },
    [onSuccess, successRedirect, router],
  );

  // Error handler
  const handleError = useCallback(
    (error: string) => {
      if (onError) {
        onError(error);
      }
      if (error === "INVALID_SESSION") {
        router.push("/signup?error=session_expired");
      }
    },
    [onError, router],
  );

  // Mutations
  const verifyOtpMutation = useVerifyOTPMutation({
    endpoint: verifyEndpoint,
    onSuccess: handleSuccess,
    onError: handleError,
  });

  // Form Submission
  const handleSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();

      const otpString = otp.join("");
      if (otpString.length !== OTP_LENGTH) {
        return;
      }
      verifyOtpMutation.mutate({ email, otp: otpString });
    },
    [email, otp, verifyOtpMutation],
  );

  const resendOtpMutation = useResendOTPMutation({
    onSuccess: () => {
      setTimeLeft(TIMER_DURATION);
      setResendCooldown(RESEND_COOLDOWN);
      setOtp(Array(OTP_LENGTH).fill(""));
      inputRefs.current[0]?.focus();
    },
  });

  // Resend OTP
  const handleResend = useCallback(() => {
    if (resendCooldown > 0) return;

    resendOtpMutation.mutate({ email: "amir@gmail.com" });
  }, [resendCooldown, resendOtpMutation]);

  const handleGoBack = useCallback(() => {
    router.push("/signup");
  }, [router]);
  // Computed values
  const minutes = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const seconds = String(timeLeft % 60).padStart(2, "0");
  const isOtpComplete = otp.every(digit => digit !== "");
  const canResend = timeLeft > 0 && resendCooldown === 0;
  const isExpired = timeLeft === 0;

  if (!email) return null;

  return (
    <div className="min-h-screen bg-background transition-colors duration-300 flex items-center justify-center p-4">
      <Card className="w-full max-w-md animate-fade-in-up animate-delay-100 hover:shadow-lg hover:shadow-primary/10 transition-all duration-300">
        <CardHeader className="space-y-1 pb-4">
          <CardTitle className="text-center text-xl">Enter Verification Code</CardTitle>
          <p className="text-center text-sm text-muted-foreground">We sent a {OTP_LENGTH}-digit code to</p>
          <p className="text-center text-sm font-medium">{email}</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* OTP Input Fields */}
            <div className="flex justify-center gap-2 sm:gap-3">
              {otp.map((digit, index) => (
                <Input
                  key={index}
                  ref={el => (inputRefs.current[index] = el)}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]"
                  maxLength={1}
                  value={digit}
                  onChange={e => handleOtpChange(index, e.target.value)}
                  onKeyDown={e => handleKeyDown(index, e)}
                  onPaste={index === 0 ? handlePaste : undefined}
                  className={`w-12 h-12 sm:w-14 sm:h-14 text-center text-xl sm:text-2xl font-bold transition-all duration-200 focus:scale-110 hover:border-primary/50 focus:border-primary ${
                    digit ? "border-primary bg-primary/5" : ""
                  } ${isExpired ? "border-red-300 bg-red-50" : ""}`}
                  placeholder="0"
                  disabled={isExpired || verifyOtpMutation.isPending}
                  aria-label={`Digit ${index + 1} of ${OTP_LENGTH}`}
                />
              ))}
            </div>

            {/* Timer and Status */}
            <div className="text-center space-y-2">
              {!isExpired ? (
                <p className="text-sm text-muted-foreground">
                  Code expires in{" "}
                  <span className="font-mono font-semibold">
                    {minutes}:{seconds}
                  </span>
                </p>
              ) : (
                <p className="text-sm text-red-600 font-medium">Code has expired. Please request a new one.</p>
              )}

              {attempts > 0 && (
                <p className="text-xs text-amber-600">
                  {attempts === 1 ? "1 attempt made" : `${attempts} attempts made`}
                  {attempts >= 3 && " - Please double-check the code"}
                </p>
              )}
            </div>

            {/* Error Display */}
            {verifyOtpMutation.isError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600 text-center">
                  {verifyOtpMutation.error?.response?.data?.error ||
                    verifyOtpMutation.error?.message ||
                    "Verification failed. Please try again."}
                </p>
              </div>
            )}

            {/* Verify Button */}
            <Button
              type="submit"
              className="w-full text-lg py-6 hover:scale-105 transition-transform duration-200"
              disabled={!isOtpComplete || verifyOtpMutation.isPending || isExpired}
            >
              {verifyOtpMutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Verifying...
                </>
              ) : (
                "Verify Code"
              )}
            </Button>
          </form>

          {/* Resend Section */}
          <div className="text-center space-y-3">
            <p className="text-sm text-muted-foreground">Didn't receive the code?</p>

            <Button
              type="button"
              variant="outline"
              disabled={!canResend || resendOtpMutation.isPending}
              onClick={handleResend}
              className="w-full hover:scale-105 transition-transform duration-200"
            >
              {resendOtpMutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2" />
                  Sending...
                </>
              ) : resendCooldown > 0 ? (
                `Resend in ${resendCooldown}s`
              ) : (
                "Resend Code"
              )}
            </Button>
          </div>

          {/* Navigation */}
          <div className="flex justify-between items-center text-sm">
            <Button type="button" variant="link" onClick={handleGoBack} className="text-muted-foreground hover:text-primary">
              ← Change Email
            </Button>

            <Link href="/help" className="text-muted-foreground hover:text-primary transition-colors">
              Need Help?
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
