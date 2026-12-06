"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Input from "@/components/ui/input";
import Button from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import Loader from "@/components/ui/loader";
import { isValidEmail, isNotEmpty } from "@/utils/validation";
import { logger } from "@/utils/logger";
import toast from "react-hot-toast";
import { formatLoginApiError } from "@/lib/authApiErrors";
import { KRAFTER_SIGNUP_SHORT_URL } from "@/lib/krafterSignupIntent";
import { routeAfterAuthLogin } from "@/lib/postLoginRouting";

const LoginPageContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loginTasker, isAuthenticated, isLoading, error, clearError } = useAuthStore();

  // Form data state
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  useEffect(() => {
    if (isAuthenticated) {
      void routeAfterAuthLogin(router, searchParams.get("redirect"));
    }
  }, [isAuthenticated, router, searchParams]);

  const handleInputChange = (field: string, value: string | boolean) => {
    if (error) clearError();
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const isFormValid = () => {
    return (
      isNotEmpty(formData.email) &&
      isNotEmpty(formData.password) &&
      isValidEmail(formData.email)
    );
  };

  const handleBack = () => {
    router.back();
  };

  const handleSubmit = async () => {
    if (!isFormValid()) {
      toast.error("Please fill in all fields correctly");
      return;
    }

    try {
      await loginTasker(formData.email, formData.password);
      toast.success("Login successful! Welcome back, Tasker.");
      await routeAfterAuthLogin(router, searchParams.get("redirect"));
    } catch (err: unknown) {
      const msg = formatLoginApiError(err, useAuthStore.getState().error);
      toast.error(msg);
    }
  };

  return (
    <main className="relative w-full min-h-screen bg-white flex items-center justify-center px-4 sm:px-6 lg:px-8">
      {isLoading ? (
        <Loader />
      ) : (
        <div className="w-full max-w-4xl mx-auto h-screen flex flex-col py-8">
          <div className="flex items-center justify-between mb-8">
            <button
              onClick={handleBack}
              className="text-2xl hover:opacity-70 transition-opacity"
            >
              <ArrowLeft />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="space-y-6">
              <h1 className="text-[24px] sm:text-[28px] lg:text-[32px] font-gerat font-bold mb-8">
                Tasker Welcome Back
              </h1>

              <Input
                label="Email"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={(value) => handleInputChange("email", value)}
              />
              <div className="flex flex-col gap-1">
                  <div className="flex justify-end">
                    <p
                      onClick={() => router.push("/tasker/forgot-password")}
                      className="text-brand-blue text-[14px] font-mabry cursor-pointer underline -mb-6"
                    >
                      Forgot password?
                    </p>
                  </div>
                  <Input
                    label="Password"
                    type="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(value) => handleInputChange("password", value)}
                  />
                </div>
              
              <div className="mt-10">
                <div className="text-center text-[16px] my-4 font-mabry">
                  Or sign in with
                </div>
                <div className="flex gap-4 justify-center pb-4">
                   <button className="w-14 h-14 bg-white border border-[#0000001A] rounded-xl flex items-center justify-center hover:bg-gray-50 transition-all shadow-sm">
                    <Image src="/google.svg" alt="Google" width={24} height={24} />
                  </button>
                  <button className="w-14 h-14 bg-black rounded-xl flex items-center justify-center hover:bg-gray-900 transition-all">
                    <Image src="/apple.svg" alt="Apple" width={24} height={24} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-auto space-y-4">
            <div className="text-center text-[14px] font-mabry">
              <span className="text-brand-orange">
                Don&apos;t have a tasker account?{" "}
              </span>
              <button
                onClick={() => router.push(KRAFTER_SIGNUP_SHORT_URL)}
                className="text-brand-blue font-semibold hover:underline"
              >
                Sign Up
              </button>
            </div>

            <div>
              <Button
                variant="primary"
                onClick={handleSubmit}
                fullWidth
                disabled={!isFormValid()}
              >
                Sign In
              </Button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default function Page() {
  return (
    <Suspense fallback={<Loader />}>
      <LoginPageContent />
    </Suspense>
  );
}
