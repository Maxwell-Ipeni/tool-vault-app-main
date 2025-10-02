import { NotificationPanel } from "@/components/notifications/NotificationPanel";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { Loan, LoanStatus, Staff, Tool, ToolStatus } from "@/types/inventory";
import { Bell, LogOut, Moon, Settings, Shield, SunMedium, User } from "lucide-react";
import { useEffect, useState } from "react";

interface HeaderProps {
  onSearch?: (query: string) => void;
  loans: Loan[];
  tools: Tool[];
  staff: Staff[];
}

export function Header({ onSearch, loans, tools, staff }: HeaderProps) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const { user, role, signOut } = useAuth();
  const [isDark, setIsDark] = useState<boolean>(() =>
    document.documentElement.classList.contains("dark")
  );

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [isDark]);

  const handleSignOut = async () => {
    await signOut();
  };

  const getNotificationCount = () => {
    const now = new Date();
    let count = 0;

    // Overdue loans
    count += loans.filter(
      (loan) => loan.status === LoanStatus.ACTIVE && now > loan.expectedReturnDate
    ).length;

    // Due soon (within 24 hours)
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    count += loans.filter(
      (loan) =>
        loan.status === LoanStatus.ACTIVE &&
        now < loan.expectedReturnDate &&
        loan.expectedReturnDate < tomorrow
    ).length;

    // Tools requiring maintenance
    count += tools.filter((tool) => tool.status === ToolStatus.MAINTENANCE).length;

    return count;
  };

  const notificationCount = getNotificationCount();

  return (
    <>
      <header className="sticky top-0 z-40 bg-gradient-to-r from-card to-card/90 backdrop-blur supports-[backdrop-filter]:bg-card/70 border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Left Section */}
          <div className="flex items-center space-x-4">
            {/* Dark/Light Toggle */}
            <Button
              variant="ghost"
              size="icon"
              title={isDark ? "Switch to light" : "Switch to dark"}
              onClick={() => setIsDark(!isDark)}
            >
              {isDark ? <SunMedium className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>

            {/* Clickable Logo + Department text */}
            <div
              className="flex flex-col items-center cursor-pointer"
              onClick={() => (window.location.href = "/dashboard")}
            >
              <img
                src="/logo.jpeg"
                alt="KIRDI - Engineering & ICT Department"
                className="h-12 w-auto drop-shadow-sm"
              />
              <p className="text-sm font-bold text-center text-foreground mt-1">
                Engineering & ICT Department
              </p>
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              title="Notifications"
              onClick={() => setNotificationsOpen(true)}
            >
              <Bell className="w-5 h-5" />
              {notificationCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {notificationCount}
                </span>
              )}
            </Button>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <User className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  <div className="flex items-center gap-2">
                    <span>{user?.email || "My Account"}</span>
                    {role && (
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Shield className="w-3 h-3" /> {role}
                      </span>
                    )}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => (window.location.href = "/?view=settings")}>
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem>Profile</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Notification Panel */}
      <NotificationPanel
        loans={loans}
        tools={tools}
        staff={staff}
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
      />
    </>
  );
}
