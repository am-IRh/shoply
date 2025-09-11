import { AuthError, ValidationError } from "@repo/error-handler";
import redis from "@repo/redis";
import { randomInt } from "crypto";
import type { RegistrationData } from "../../types";
import { sendEmail } from "./sendMail";

const emailRegex = /^\S+@\S+\.\S+$/;

export const validateRegistrationData = (data: RegistrationData, userType: "seller" | "user" = "user") => {
  const { name, email, password, phone_number: phoneNumber, country } = data;

  if (!name || !email || !password || (userType === "seller" && !phoneNumber && !country)) {
    return new ValidationError("Missing required fields");
  }
  if (!emailRegex.test(email)) {
    return new ValidationError("Invalid email format");
  }
};

export const checkOtpRestriction = async (email: string) => {
  if (await redis.get(`otp_lock:${email}`)) {
    throw new AuthError("OTP requests are temporarily locked");
  }
  if (await redis.get(`otp_spam_lock:${email}`)) {
    throw new AuthError("Too many OTP requests");
  }
  if (await redis.get(`otp-cooldown:${email}`)) {
    throw new AuthError("Please wait before requesting another OTP");
  }
};

export const trackOtpRequest = async (email: string) => {
  const otpRequestKey = `otp_requests_count:${email}`;
  const otpRequest = parseInt((await redis.get(otpRequestKey)) ?? "0", 10);

  if (otpRequest >= 2) {
    await redis.set(`otp_spam_lock:${email}`, "true", { ex: 3600 }); // 1h
    throw new Error("Too many OTP requests");
  }

  await redis.set(`otp_requests_count:${email}`, otpRequest + 1, { ex: 60 });
};

export const sendOtp = async (name: string, email: string, template: string) => {
  const otp = randomInt(1000, 9999).toString();

  await sendEmail(email, "Your OTP Code", template, { name, otp });
  // Store OTP in Redis with expiration
  await redis.set(`otp:${email}`, String(otp), { ex: 300 });
  await redis.set(`otp-cooldown:${email}`, "true", { ex: 60 });
};

export const verifyOtp = async (email: string, otp: string) => {
  const storedOtp = (await redis.get(`otp:${email}`)) as string;

  if (!storedOtp) {
    throw new ValidationError("Invalid or expired OTP");
  }
  const failedAttemptsKey = `otp_attempts:${email}`;
  const failedAttempts = parseInt((await redis.get(failedAttemptsKey)) ?? "0", 10);

  if (storedOtp != otp) {
    if (failedAttempts >= 2) {
      await redis.set(`otp_lock:${email}`, "true", { ex: 1800 }); // 30 minutes
      await redis.del(`otp:${email}`, failedAttemptsKey);
      throw new ValidationError("Too many failed attempts. OTP requests are temporarily locked");
    }
    await redis.set(failedAttemptsKey, failedAttempts + 1);
    throw new ValidationError(`Incorrect OTP. ${2 - failedAttempts} attempt left`);
  }
  await redis.del(`otp:${email}`, failedAttemptsKey);
};
