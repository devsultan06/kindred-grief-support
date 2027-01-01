import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Counsellor sign in" };

export default function CounsellorLoginPage() {
  return (
    <AuthLayout suffix="Counsellor" quote="Thank you for being the person someone needed today." image="/images/still-flowers.jpg">
      <Suspense><LoginForm role="counsellor" /></Suspense>
    </AuthLayout>
  );
}
