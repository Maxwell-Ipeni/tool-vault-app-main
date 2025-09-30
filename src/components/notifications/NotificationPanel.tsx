import { Bell, Clock, AlertTriangle, CheckCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Loan, Tool, Staff, LoanStatus, ToolStatus } from "@/types/inventory";
import { formatDistanceToNow } from "date-fns";

interface NotificationPanelProps {
  loans: Loan[];
  tools: Tool[];
  staff: Staff[];
  isOpen: boolean;
  onClose: () => void;
}

interface Notification {
  id: string;
  type: 'overdue' | 'due_soon' | 'returned' | 'maintenance';
  title: string;
  message: string;
  timestamp: Date;
  severity: 'high' | 'medium' | 'low';
}

export function NotificationPanel({ loans, tools, staff, isOpen, onClose }: NotificationPanelProps) {
  const generateNotifications = (): Notification[] => {
    const notifications: Notification[] = [];
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    // Overdue loans
    loans.forEach(loan => {
      if (loan.status === LoanStatus.ACTIVE && now > loan.expectedReturnDate) {
        const tool = tools.find(t => t.id === loan.toolId);
        const staffMember = staff.find(s => s.id === loan.staffId);
        notifications.push({
          id: `overdue-${loan.id}`,
          type: 'overdue',
          title: 'Overdue Return',
          message: `${tool?.name} borrowed by ${staffMember?.name} is ${formatDistanceToNow(loan.expectedReturnDate)} overdue`,
          timestamp: loan.expectedReturnDate,
          severity: 'high'
        });
      }
    });

    // Due soon (within 24 hours)
    loans.forEach(loan => {
      if (loan.status === LoanStatus.ACTIVE && 
          now < loan.expectedReturnDate && 
          loan.expectedReturnDate < tomorrow) {
        const tool = tools.find(t => t.id === loan.toolId);
        const staffMember = staff.find(s => s.id === loan.staffId);
        notifications.push({
          id: `due-soon-${loan.id}`,
          type: 'due_soon',
          title: 'Return Due Soon',
          message: `${tool?.name} borrowed by ${staffMember?.name} is due ${formatDistanceToNow(loan.expectedReturnDate, { addSuffix: true })}`,
          timestamp: loan.expectedReturnDate,
          severity: 'medium'
        });
      }
    });

    // Recently returned (last 24 hours)
    loans.forEach(loan => {
      if (loan.status === LoanStatus.RETURNED && 
          loan.returnedAt && 
          now.getTime() - loan.returnedAt.getTime() < 24 * 60 * 60 * 1000) {
        const tool = tools.find(t => t.id === loan.toolId);
        const staffMember = staff.find(s => s.id === loan.staffId);
        notifications.push({
          id: `returned-${loan.id}`,
          type: 'returned',
          title: 'Tool Returned',
          message: `${tool?.name} returned by ${staffMember?.name}`,
          timestamp: loan.returnedAt,
          severity: 'low'
        });
      }
    });

    // Tools requiring maintenance
    tools.forEach(tool => {
      if (tool.status === ToolStatus.MAINTENANCE) {
        notifications.push({
          id: `maintenance-${tool.id}`,
          type: 'maintenance',
          title: 'Maintenance Required',
          message: `${tool.name} requires maintenance attention`,
          timestamp: new Date(),
          severity: 'medium'
        });
      }
    });

    return notifications.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  };

  const notifications = generateNotifications();

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'overdue':
        return <AlertTriangle className="w-4 h-4 text-destructive" />;
      case 'due_soon':
        return <Clock className="w-4 h-4 text-warning" />;
      case 'returned':
        return <CheckCircle className="w-4 h-4 text-success" />;
      case 'maintenance':
        return <Bell className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getSeverityColor = (severity: Notification['severity']) => {
    switch (severity) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'secondary';
      case 'low':
        return 'outline';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm">
      <div className="fixed right-0 top-0 h-full w-96 bg-background border-l shadow-lg">
        <Card className="h-full rounded-none border-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-lg font-semibold">Notifications</CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{notifications.length}</Badge>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[calc(100vh-80px)]">
              {notifications.length === 0 ? (
                <div className="p-6 text-center text-muted-foreground">
                  <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No notifications</p>
                </div>
              ) : (
                <div className="space-y-0">
                  {notifications.map((notification, index) => (
                    <div key={notification.id}>
                      <div className="p-4 hover:bg-accent/50 transition-colors">
                        <div className="flex items-start gap-3">
                          {getNotificationIcon(notification.type)}
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-medium">
                                {notification.title}
                              </p>
                              <Badge variant={getSeverityColor(notification.severity)} className="text-xs">
                                {notification.severity}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {notification.message}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatDistanceToNow(notification.timestamp, { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                      </div>
                      {index < notifications.length - 1 && <Separator />}
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}