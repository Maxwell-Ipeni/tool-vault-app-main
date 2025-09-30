import { Package, Users, Clock, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InventoryStats } from "@/types/inventory";

interface StatsCardsProps {
  stats: InventoryStats;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: "Total Tools",
      value: stats.totalTools,
      icon: Package,
      description: "Total inventory count",
      color: "text-primary",
    },
    {
      title: "Available",
      value: stats.availableTools,
      icon: Package,
      description: "Ready for loan",
      color: "text-success",
    },
    {
      title: "In Use",
      value: stats.toolsInUse,
      icon: Clock,
      description: "Currently borrowed",
      color: "text-warning",
    },
    {
      title: "Overdue",
      value: stats.overdueLoans,
      icon: AlertTriangle,
      description: "Past return date",
      color: "text-destructive",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card 
            key={card.title}
            className="hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer group border-l-4 border-l-transparent hover:border-l-primary"
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium group-hover:text-primary transition-colors">
                {card.title}
              </CardTitle>
              <div className="p-2 rounded-lg bg-accent group-hover:bg-primary/20 transition-colors">
                <Icon className={`w-4 h-4 ${card.color} group-hover:scale-110 transition-transform duration-200`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold group-hover:text-primary transition-colors">{card.value}</div>
              <p className="text-xs text-muted-foreground">
                {card.description}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}