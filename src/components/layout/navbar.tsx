import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  LogOut,
  User,
  Settings,
  Shield,
  Briefcase,
  FileText,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { SignOutButton } from "./signout-button";
import { NotificationCenter } from "../notifications/notification-center";

export async function Navbar() {
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  const initials =
    session.user.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() || session.user.email[0].toUpperCase();

  return (
    <nav className="border-b bg-white">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link href="/dashboard" className="text-xl font-bold text-primary">
              AI Job Portal
            </Link>
            <div className="hidden md:flex space-x-4">
              <Link
                href="/dashboard"
                className="text-sm font-medium hover:text-primary"
              >
                Dashboard
              </Link>
              {session.user.role === "CANDIDATE" && (
                <>
                  <Link
                    href="/jobs"
                    className="text-sm font-medium hover:text-primary"
                  >
                    Browse Jobs
                  </Link>
                  <Link
                    href="/candidate/profile"
                    className="text-sm font-medium hover:text-primary"
                  >
                    My Profile
                  </Link>
                  <Link
                    href="/recommendations"
                    className="text-sm font-medium hover:text-primary"
                  >
                    Recommendations
                  </Link>
                  <Link
                    href="/saved-jobs"
                    className="text-sm font-medium hover:text-primary"
                  >
                    Saved Jobs
                  </Link>
                  <Link
                    href="/candidate/matches"
                    className="text-sm font-medium hover:text-primary"
                  >
                    My Matches
                  </Link>
                </>
              )}
              {session.user.role === "COMPANY" && (
                <>
                  <Link
                    href="/company/jobs"
                    className="text-sm font-medium hover:text-primary"
                  >
                    My Jobs
                  </Link>
                  <Link
                    href="/company/jobs/new"
                    className="text-sm font-medium hover:text-primary"
                  >
                    Post Job
                  </Link>
                  <Link
                    href="/company/profile"
                    className="text-sm font-medium hover:text-primary"
                  >
                    Company Profile
                  </Link>
                </>
              )}
              {session.user.role === "ADMIN" && (
                <>
                  <Link
                    href="/admin"
                    className="text-sm font-medium hover:text-primary"
                  >
                    Admin Panel
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {!session.user.emailVerified && (
              <Link href="/auth/verify-email">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-amber-600 border-amber-600"
                >
                  Verify Email
                </Button>
              </Link>
            )}

            <NotificationCenter />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-10 w-10 rounded-full"
                >
                  <Avatar>
                    <AvatarFallback className="bg-primary text-white">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {session.user.name || "User"}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {session.user.email}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {session.user.role.toLowerCase()}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {session.user.role === "CANDIDATE" && (
                  <DropdownMenuItem asChild>
                    <Link href="/candidate/profile" className="cursor-pointer">
                      <FileText className="mr-2 h-4 w-4" />
                      My Profile
                    </Link>
                  </DropdownMenuItem>
                )}
                {session.user.role === "COMPANY" && (
                  <>
                    <DropdownMenuItem asChild>
                      <Link href="/company/profile" className="cursor-pointer">
                        <User className="mr-2 h-4 w-4" />
                        Company Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/company/jobs" className="cursor-pointer">
                        <Briefcase className="mr-2 h-4 w-4" />
                        My Jobs
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                {session.user.role === "ADMIN" && (
                  <DropdownMenuItem asChild>
                    <Link href="/admin" className="cursor-pointer">
                      <Shield className="mr-2 h-4 w-4" />
                      Admin Panel
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <SignOutButton />
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </nav>
  );
}
