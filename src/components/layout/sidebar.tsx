"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "@/hooks/use-current-user";
import {
  LayoutDashboard,
  BookOpen,
  Monitor,
  ClipboardCheck,
  Calendar,
  MessageSquare,
  GraduationCap,
  Settings,
  Users,
  FolderOpen,
} from "lucide-react";

const studentLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/courses", label: "Courses", icon: BookOpen },
  { href: "/classroom", label: "Classroom", icon: Monitor },
  { href: "/tests", label: "Tests", icon: ClipboardCheck },
  { href: "/planner", label: "Planner", icon: Calendar },
  { href: "/messages", label: "Messages", icon: MessageSquare },
];

const teacherLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/courses", label: "Courses", icon: BookOpen },
  { href: "/classroom", label: "Classroom", icon: Monitor },
  { href: "/tests", label: "Tests", icon: ClipboardCheck },
  { href: "/tests/question-bank", label: "Question Bank", icon: FolderOpen },
  { href: "/planner", label: "Planner", icon: Calendar },
  { href: "/messages", label: "Messages", icon: MessageSquare },
  { href: "/sessions", label: "Sessions", icon: GraduationCap },
];

const adminLinks = [
  ...teacherLinks,
  { href: "/admin", label: "Admin", icon: Settings },
  { href: "/admin/users", label: "Users", icon: Users },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useCurrentUser();

  const links =
    user?.role === "ADMIN"
      ? adminLinks
      : user?.role === "TEACHER"
        ? teacherLinks
        : studentLinks;

  return (
    <aside className="hidden md:flex md:w-64 md:flex-col md:border-r bg-sidebar">
      <div className="flex h-16 items-center gap-2 border-b px-6">
        <GraduationCap className="h-6 w-6 text-primary" />
        <span className="font-bold">DROANA</span>
      </div>
      <nav className="flex-1 space-y-1 p-4">
        {links.map((link) => {
          const isActive = pathname === link.href || pathname.startsWith(link.href + "/");
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50"
              )}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
