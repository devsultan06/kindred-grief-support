import { RoleGuard } from "@/components/auth/RoleGuard";
import { AppShell } from "@/components/layout/AppShell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard>
      <AppShell role="counsellor">{children}</AppShell>
    </RoleGuard>
  );
}
