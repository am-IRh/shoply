import prisma from "@repo/database";
import { AuthError, ValidationError } from "@repo/error-handler";
import { Context, Next } from "hono";
import { getCookie } from "hono/cookie";
import { verify } from "hono/jwt";

export const isAuthenticated = async (c: Context, next: Next) => {
  try {
    let accessToken = getCookie(c, "accessToken") || c.req.header("Authorization");

    // Verify the access token
    if (!accessToken) throw new ValidationError("Unauthorized! No access token provided.");
    // If token comes from Authorization header, remove 'Bearer ' prefix
    if (accessToken && accessToken.startsWith("Bearer ")) {
      accessToken = accessToken.substring(7);
    }
    const decoded = (await verify(accessToken, process.env.ACCESS_TOKEN_SECRET || "your-access-token-secret")) as {
      id: string;
      role: string;
      exp?: number;
    };
    if (!decoded || !decoded.id || !decoded.role) throw new AuthError("Forbidden! Invalid access token");
    // Check if token is expired (if exp is present)
    if (decoded.exp && decoded.exp < Date.now()) {
      throw new AuthError("Forbidden! Token expired");
    }
    // Fetch user from database to ensure they still exist and are valid
    const user = await prisma.users.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        email: true,
      },
    });
    if (!user) {
      throw new AuthError("Forbidden! User not found");
    }
    c.set("user", {
      id: user.id,
      email: user.email,
    });
    await next();
  } catch (err) {
    throw err;
  }
};

export const getUser = (c: Context) => {
  try {
    const user = c.get("user");
    if (!user) {
      throw new AuthError("User not authenticated");
    }
    return c.json({ success: true, user }, 200);
  } catch (err) {
    return c.json({ error: "Failed to get user" }, 500);
  }
};
