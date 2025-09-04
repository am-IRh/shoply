import { Hono } from "hono";
import { sign } from "hono/jwt";

import { RegistrationData } from "../../types";

import { checkOtpRestriction, sendOtp, trackOtpRequest, validateRegistrationData, verifyOtp } from "../utils/auth.helper";
import prisma from "@repo/database";
import { AppError, AuthError, ValidationError } from "@repo/error-handler";
import { setSecureCookie } from "../utils/cookies/setCookie";

const auth = new Hono();

// Registration endpoint (name, email, password, seller+ (phone_number, country))
auth.post("/register", async c => {
  console.log("why mf");
  const body = await c.req.json<RegistrationData>();
  const { name, email } = body;

  try {
    // check user input
    const error = validateRegistrationData(body);
    if (error) throw error;

    // check if user already exists
    const existingUser = await prisma.users.findUnique({
      where: { email },
    });

    if (existingUser) throw new ValidationError("User already exists");

    // check if user has any limits to request OTP
    await checkOtpRestriction(email);
    await trackOtpRequest(email);
    await sendOtp(name, email, "user-activation-mail");

    return c.json({ message: "Registration successful" }, 200);
  } catch (err) {
    throw err;
  }
});

// Verify user endpoint
auth.post("/verify-user", async c => {
  try {
    const { email, otp, password, name } = await c.req.json();
    if (!email || !otp || !password || !name) {
      throw new ValidationError("Missing required fields");
    }

    // check if user already exists
    const existingUser = await prisma.users.findUnique({
      where: { email },
    });

    if (existingUser) throw new ValidationError("User already exists");

    // verify otp
    await verifyOtp(email, otp);
    // create user
    const hashedPassword = await Bun.password.hash(password);
    await prisma.users.create({
      data: { name, email, password: hashedPassword },
    });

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
    const accessToken = await sign(
      { id: user.id, role: "user", exp: Date.now() + 15 * 60 * 1000 },
      process.env.ACCESS_TOKEN_SECRET as string,
    );
    const refreshToken = await sign(
      { id: user.id, role: "user", exp: Date.now() + 7 * 24 * 60 * 60 * 1000 },
      process.env.REFRESH_TOKEN_SECRET as string,
    );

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

// Endpoint to handle forget password
auth.post("forget-password-user", async c => {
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
    await sendOtp(user.name, email, "forget-password-mail");

    return c.json({ message: "OTP sent to your email", success: true }, 200);
  } catch (err) {
    throw err;
  }
});

// verify User forget password OTP
auth.post("/verify-forget-password-user", async c => {
  try {
    const { email, otp } = await c.req.json();
    if (!email || !otp) {
      throw new ValidationError("Missing required fields");
    }
    await verifyOtp(email, otp);

    return c.json({ message: "OTP verified successfully", success: true }, 200);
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
