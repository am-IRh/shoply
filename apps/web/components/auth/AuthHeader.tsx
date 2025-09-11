"use client";

import { usePathname } from "next/navigation";

const AuthHeader = () => {
  const pathname = usePathname();

  const isLogin = pathname === "/signin";
  const isSignup = pathname === "/signup";

  //login header
  return isLogin ? (
    <div className="text-center space-y-2 animate-fade-in-up">
      <h2 className="text-3xl font-bold text-foreground">Welcome Back</h2>
      <p className="text-muted-foreground">Sign in to your account</p>
    </div>
  ) : isSignup ? (
    <div className="text-center space-y-2 animate-fade-in-up">
      <h2 className="text-3xl font-bold text-foreground">Create Account</h2>
      <p className="text-muted-foreground">Join Shoply and start shopping today</p>
    </div>
  ) : null;
};

export default AuthHeader;
