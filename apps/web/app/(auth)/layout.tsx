import AuthHeader from "@/components/auth/AuthHeader";
import AuthNavigation from "@/components/auth/AuthnNavigation";

export default async function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      <AuthNavigation />
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md space-y-8">
          <AuthHeader />
          {children}
        </div>
      </div>
    </div>
  );
}
