import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "../theme-toggle";

const AuthNavigation = () => {
  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-all duration-200 hover:scale-105"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
            <h1 className="text-2xl font-bold text-primary hover:scale-105 transition-transform duration-200 cursor-pointer">Shoply</h1>
          </div>
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
};

export default AuthNavigation;
