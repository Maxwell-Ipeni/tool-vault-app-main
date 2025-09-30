import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { JobCardData, Loan, LoanStatus, Staff, Tool } from "@/types/inventory";
import { formatDistanceToNow } from "date-fns";
import { Clock, MapPin } from "lucide-react";

interface RecentActivityProps {
  loans: Loan[];
  tools: Tool[];
  staff: Staff[];
  jobCards?: JobCardData[];
}

export function RecentActivity({ loans, tools, staff, jobCards = [] }: RecentActivityProps) {
  const recentLoans = loans
    .sort((a, b) => b.borrowedAt.getTime() - a.borrowedAt.getTime())
    .slice(0, 5);

  const getStatusBadgeVariant = (status: LoanStatus) => {
    switch (status) {
      case LoanStatus.ACTIVE:
        return "default";
      case LoanStatus.RETURNED:
        return "secondary";
      case LoanStatus.OVERDUE:
        return "destructive";
      default:
        return "secondary";
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentLoans.map((loan) => {
            const tool = tools.find((t) => t.id === loan.toolId);
            const staffMember = staff.find((s) => s.id === loan.staffId);
            const jobCard = jobCards.find((j) => j.id === loan.jobCardId);

            if (!tool || !staffMember) return null;

            return (
              <div
                key={loan.id}
                className="p-3 bg-accent/50 rounded-lg space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium">{tool.name}</span>
                      <Badge variant={getStatusBadgeVariant(loan.status)}>
                        {loan.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {loan.status === LoanStatus.RETURNED ? "Returned" : "Borrowed"} by{" "}
                      <span className="font-medium">{staffMember.name}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(
                        loan.status === LoanStatus.RETURNED && loan.returnedAt
                          ? loan.returnedAt
                          : loan.borrowedAt,
                        { addSuffix: true }
                      )}
                    </p>
                  </div>
                  {loan.quantity > 1 && (
                    <div className="text-sm text-muted-foreground">
                      Qty: {loan.quantity}
                    </div>
                  )}
                </div>

                {/* Job Card Information */}
                {jobCard && (
                  <div className="bg-background/50 p-2 rounded border-l-2 border-l-primary">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-sm font-medium text-foreground">{jobCard.title}</h4>
                      <div className="flex gap-1">
                        <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${jobCard.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                            jobCard.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                              jobCard.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-green-100 text-green-800'
                          }`}>
                          {jobCard.priority}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${jobCard.status === 'in_progress' ? 'bg-purple-100 text-purple-800' :
                            jobCard.status === 'completed' ? 'bg-green-100 text-green-800' :
                              jobCard.status === 'planned' ? 'bg-blue-100 text-blue-800' :
                                'bg-gray-100 text-gray-800'
                          }`}>
                          {jobCard.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mb-1 line-clamp-1">
                      {jobCard.description}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{jobCard.estimatedDuration}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <span>{jobCard.location}</span>
                      </div>
                      {jobCard.projectCode && (
                        <div className="font-mono text-primary">
                          {jobCard.projectCode}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Fallback to purpose if no job card */}
                {!jobCard && loan.purpose && (
                  <div className="bg-background/50 p-2 rounded">
                    <div className="text-xs font-medium text-foreground mb-1">Purpose:</div>
                    <div className="text-xs text-muted-foreground">{loan.purpose}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}