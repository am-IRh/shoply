import { Hono } from "hono";
import { sign, verify } from "hono/jwt";
import redis from "@repo/redis";
import prisma from "@repo/database";
import { AppError, AuthError, ValidationError } from "@repo/error-handler";

import { RegistrationData } from "../../types";

import { checkOtpRestriction, sendOtp, trackOtpRequest, validateRegistrationData, verifyOtp } from "../utils/auth.helper";
import { setSecureCookie } from "../utils/cookies/setCookie";
import { getUser, isAuthenticated } from "../utils/auth.middleware";

const auth = new Hono();
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || "your-secret-token";
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || "your-refresh-token";
// Registration endpoint (name, email, password, seller+ (phone_number, country))
auth.post("/send-otp", async c => {
  const { name, email, password } = await c.req.json<RegistrationData>();

  try {
    // check user input
    const error = validateRegistrationData({ name, email, password });
    if (error) throw error;

    // check if user already exists
    const existingUser = await prisma.users.findUnique({ where: { email } });
    if (existingUser) throw new ValidationError("User already exists", "USER_EXISTS");

    // check if user has any limits to request OTP
    await checkOtpRestriction(email);
    await trackOtpRequest(email);
    await sendOtp(name, email, "user-activation-mail");

    await redis.set(`pending:${email}`, { email, name, password }, { ex: 300 });
    return c.json({ success: true, email }, 200);
  } catch (err) {
    throw err;
  }
});

// Verify user endpoint
auth.post("/verify-user", async c => {
  const { otp, email } = await c.req.json();
  try {
    if (!email || !otp) throw new ValidationError("Missing required fields");

    const userData = (await redis.get(`pending:${email}`)) as { email: string; name: string; password: string };
    if (!userData) throw new AppError("No pending registration found", 400, true, "INVALID_SESSION");
    // verify otp
    await verifyOtp(email, otp);
    // get user data from cache
    const { name, password } = userData;
    // create user
    const hashedPassword = await Bun.password.hash(password);
    await prisma.users.create({
      data: { name, email, password: hashedPassword },
    });
    await redis.del(`pending:${email}`);

    return c.json({ success: true, message: "User registered successfully" }, 201);
  } catch (err) {
    throw err;
  }
});

// Login endpoint
auth.post("/login", async c => {
  try {
    const { email, password } = await c.req.json();

    if (!email || !password) {
      throw new ValidationError("Missing required fields");
    }
    // find user in DB
    const user = await prisma.users.findUnique({ where: { email } });

    if (!user) {
      throw new AuthError("User not found");
    }
    // compare password
    const isPasswordValid = await Bun.password.verify(password, user.password!);

    if (!isPasswordValid) {
      throw new AuthError("Invalid email or password");
    }
    // generate access token and refresh token
    const accessToken = await sign({ id: user.id, role: "user", exp: Date.now() + 15 * 60 * 1000 }, ACCESS_TOKEN_SECRET);
    const refreshToken = await sign({ id: user.id, role: "user", exp: Date.now() + 7 * 24 * 60 * 60 * 1000 }, REFRESH_TOKEN_SECRET);

    // Store refresh token and access token in an httpOnly secure cookie
    setSecureCookie(c, "refreshToken", refreshToken);
    setSecureCookie(c, "accessToken", accessToken);

    return c.json(
      {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
        message: "Logged in successfully",
      },
      200,
    );
  } catch (err) {
    throw err;
  }
});

auth.post("/refresh-token", async c => {
  const refreshToken = await c.req.json();
  if (!refreshToken) throw new ValidationError("Unauthorized! no refresh token.");

  const decoded = (await verify(refreshToken, REFRESH_TOKEN_SECRET)) as { id: string; role: string };
  if (!decoded || !decoded.id || !decoded.role) throw new AuthError("Forbidden! Invalid refresh token");

  const user = await prisma.users.findUnique({ where: { id: decoded.id } });
  if (!user) throw new AuthError("Forbidden! User/seller not found");

  const newAccessToken = await sign({ id: user.id, role: "user", exp: Date.now() + 15 * 60 * 1000 }, ACCESS_TOKEN_SECRET);
  setSecureCookie(c, "accessToken", newAccessToken);

  return c.json({ success: true }, 201);
});

auth.get("/logged-in-user", isAuthenticated, getUser);
// Endpoint to handle forget password
auth.post("forgot-password-user", async c => {
  try {
    const { email } = await c.req.json();

    if (!email) {
      throw new ValidationError("Email is required");
    }
    // check if user already exists
    const user = await prisma.users.findUnique({
      where: { email },
    });
    if (!user) throw new ValidationError("User not found");

    // check otp restrictions
    await checkOtpRestriction(email);
    await trackOtpRequest(email);
    // send otp to email
    await sendOtp(user.name, email, "forgot-password-mail");

    return c.json({ message: "OTP sent to your email", success: true }, 200);
  } catch (err) {
    throw err;
  }
});

// verify User forget password OTP
auth.post("/verify-forgot-password-user", async c => {
  try {
    const { email, otp } = await c.req.json();
    if (!email || !otp) {
      throw new ValidationError("Missing required fields");
    }
    await verifyOtp(email, otp);
    const token = await sign({ email, exp: Date.now() + 10 * 60 * 1000 }, process.env.REFRESH_TOKEN_SECRET as string);
    return c.json({ message: "OTP verified successfully", success: true, redirectToken: token }, 200);
  } catch (err) {
    throw err;
  }
});

// Endpoint to handle reset password
auth.post("/reset-user-password", async c => {
  try {
    const { email, newPassword } = await c.req.json();
    if (!email || !newPassword) {
      throw new ValidationError("Missing required fields");
    }
    // find user in DB
    const user = await prisma.users.findUnique({
      where: { email },
    });

    if (!user) throw new ValidationError("User not found");
    // compare new password with old password
    const isSamePassword = await Bun.password.verify(newPassword, user.password!);
    if (isSamePassword) {
      throw new ValidationError("New password must be different from the old password");
    }
    // hash new password
    const hashedPassword = await Bun.password.hash(newPassword);
    // update password in DB
    await prisma.users.update({
      where: { email },
      data: { password: hashedPassword },
    });

    return c.json({ message: "Password reset successful", success: true }, 200);
  } catch (err) {
    if (err instanceof ValidationError) throw err;
    console.error(err);
    return c.json({ message: "Internal server error" }, 500);
  }
});
export default auth;
