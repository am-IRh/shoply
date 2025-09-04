import { Context } from "hono";
import { setCookie } from "hono/cookie";

export const setSecureCookie = (c: Context, name: string, value: string): void => {
  setCookie(c, name, value, {
    secure: true,
    httpOnly: true,
    sameSite: "None",
    maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
  });
};
