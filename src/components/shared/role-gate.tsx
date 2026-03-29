import { auth } from "@/lib/auth";

interface RoleGateProps {
  allowedRoles: string[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export async function RoleGate({ allowedRoles, children, fallback }: RoleGateProps) {
  const session = await auth();
  if (!session?.user?.role || !allowedRoles.includes(session.user.role)) {
    return fallback ?? null;
  }
  return <>{children}</>;
}
