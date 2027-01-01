import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Admin sign in" };

export default function AdminLoginPage() {
  return (
    <AuthLayout suffix="Admin" quote="Good care depends on good stewardship." image="/images/still-mug.jpg">
      <Suspense><LoginForm role="admin" /></Suspense>
    </AuthLayout>
  );
}
