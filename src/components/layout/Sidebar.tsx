import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileText,
  Home,
  MapPin,
  Package,
  Settings,
  Users
} from "lucide-react";
import { useState } from "react";

export type ViewType =
  | "dashboard"
  | "tools"
  | "staff"
  | "loans"
  | "jobcards"
  | "reports"
  | "settings"
  | "search";

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
}

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "tools", label: "Tools", icon: Package },
  { id: "staff", label: "Staff", icon: Users },
  { id: "loans", label: "Loans", icon: ClipboardList },
  { id: "jobcards", label: "Job Cards", icon: FileText },
  { id: "search", label: "Tool Search", icon: MapPin },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
] as const;

export function Sidebar({ currentView, onViewChange }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "bg-card border-r border-border transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="p-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto block"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </Button>
      </div>

      <nav className="space-y-2 px-3">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;

          return (
            <Button
              key={item.id}
              variant={isActive ? "default" : "ghost"}
              className={cn(
                "w-full justify-start h-12 group transition-all duration-200",
                collapsed && "px-3",
                !isActive && "hover:scale-105 hover:bg-accent/70"
              )}
              onClick={() => onViewChange(item.id as ViewType)}
            >
              <div className={cn(
                "p-1 rounded-md transition-colors",
                isActive ? "bg-primary-foreground/20" : "group-hover:bg-accent"
              )}>
                <Icon className={cn(
                  "w-5 h-5 transition-transform duration-200",
                  !collapsed && "mr-3",
                  "group-hover:scale-110"
                )} />
              </div>
              {!collapsed && (
                <span className="font-medium">{item.label}</span>
              )}
            </Button>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="mt-8 px-4">
          <div className="bg-gradient-to-br from-accent to-accent/50 rounded-lg p-4 hover:shadow-lg transition-all duration-300 border border-border/50">
            <h3 className="font-semibold text-accent-foreground mb-2 flex items-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
              Quick Stats
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center hover:bg-accent-foreground/10 p-1 rounded transition-colors">
                <span className="text-muted-foreground">Active Loans</span>
                <span className="font-medium">12</span>
              </div>
              <div className="flex justify-between items-center hover:bg-accent-foreground/10 p-1 rounded transition-colors">
                <span className="text-muted-foreground">Overdue</span>
                <span className="font-medium text-warning">3</span>
              </div>
              <div className="flex justify-between items-center hover:bg-accent-foreground/10 p-1 rounded transition-colors">
                <span className="text-muted-foreground">Available Tools</span>
                <span className="font-medium text-success">156</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}