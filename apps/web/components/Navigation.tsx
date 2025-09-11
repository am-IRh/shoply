"use client";
import React from "react";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "./ui/button";
import { ShoppingCart } from "lucide-react";
import { useUser } from "@/hooks/useUser";

const Navigation = () => {
  const { user, isLoading } = useUser();

  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-primary hover:scale-105 transition-transform duration-200 cursor-pointer">Shoply</h1>
          </div>
          <div className="hidden md:flex items-center space-x-8">
            <a href="#" className="text-foreground hover:text-primary transition-all duration-200 hover:scale-105">
              Shop
            </a>
            <a href="#" className="text-foreground hover:text-primary transition-all duration-200 hover:scale-105">
              Categories
            </a>
            <a href="#" className="text-foreground hover:text-primary transition-all duration-200 hover:scale-105">
              About
            </a>
            <a href="#" className="text-foreground hover:text-primary transition-all duration-200 hover:scale-105">
              Contact
            </a>
          </div>
          <div className="flex items-center space-x-4">
            <ThemeToggle />
            <Button variant="ghost" size="sm" className="hover:scale-105 transition-transform duration-200">
              <ShoppingCart className="h-5 w-5" />
            </Button>
            {!isLoading && user?.email ? (
              <p>{user.email}</p>
            ) : (
              <Button size="sm" className="hover:scale-105 transition-transform duration-200">
                {isLoading ? "loading" : "Sign In"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
