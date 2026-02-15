"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Home,
  Search,
  Briefcase,
  User,
  Bell,
  Globe,
  Building2,
  Settings,
} from "lucide-react";

export function MainNav() {
  const pathname = usePathname();

  const navItems = [
    {
      href: "/dashboard",
      label: "Dashboard",
      icon: Home,
    },
    {
      href: "/search",
      label: "Search Jobs",
      icon: Search,
    },
    {
      href: "/external-jobs",
      label: "External Jobs",
      icon: Globe,
      badge: "NEW",
    },
    {
      href: "/applications",
      label: "Applications",
      icon: Briefcase,
    },
    {
      href: "/profile",
      label: "Profile",
      icon: User,
    },
    {
      href: "/notifications",
      label: "Notifications",
      icon: Bell,
    },
  ];

  return (
    <nav className="flex items-center space-x-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname.startsWith(item.href);

        return (
          <Link key={item.href} href={item.href}>
            <Button
              variant={isActive ? "default" : "ghost"}
              size="sm"
              className={cn(
                "relative",
                isActive && "bg-primary text-primary-foreground"
              )}
            >
              <Icon className="h-4 w-4 mr-2" />
              {item.label}
              {item.badge && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
            </Button>
          </Link>
        );
      })}
    </nav>
  );
}
