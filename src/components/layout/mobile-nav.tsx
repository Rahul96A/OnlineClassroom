"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Button } from "@/components/ui/button";
import {
  Menu,
  X,
  LayoutDashboard,
  BookOpen,
  Monitor,
  ClipboardCheck,
  Calendar,
  MessageSquare,
  GraduationCap,
  Settings,
} from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/courses", label: "Courses", icon: BookOpen },
  { href: "/classroom", label: "Classroom", icon: Monitor },
  { href: "/tests", label: "Tests", icon: ClipboardCheck },
  { href: "/planner", label: "Planner", icon: Calendar },
  { href: "/messages", label: "Messages", icon: MessageSquare },
  { href: "/sessions", label: "Sessions", icon: GraduationCap },
  { href: "/admin", label: "Admin", icon: Settings, adminOnly: true },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { user } = useCurrentUser();

  return (
    <div className="md:hidden">
      <Button variant="ghost" size="icon" onClick={() => setOpen(!open)}>
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>
      {open && (
        <div className="absolute left-0 top-16 z-50 w-full border-b bg-background p-4">
          <nav className="space-y-1">
            {links
              .filter((link) => !link.adminOnly || user?.role === "ADMIN")
              .map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium",
                      isActive ? "bg-accent" : "hover:bg-accent/50"
                    )}
                  >
                    <link.icon className="h-4 w-4" />
                    {link.label}
                  </Link>
                );
              })}
          </nav>
        </div>
      )}
    </div>
  );
}
