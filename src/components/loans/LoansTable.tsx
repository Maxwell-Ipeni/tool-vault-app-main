import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { JobCardData, Loan, LoanStatus, Staff, Tool } from "@/types/inventory";
import { format, formatDistanceToNow } from "date-fns";
import { Clock, MapPin, Package2, User } from "lucide-react";

interface LoansTableProps {
  loans: Loan[];
  tools: Tool[];
  staff: Staff[];
  jobCards?: JobCardData[];
  onReturnTool?: (loan: Loan) => void;
  onViewDetails?: (loan: Loan) => void;
  onViewToolDetails?: (tool: Tool) => void;
}

export function LoansTable({
  loans,
  tools,
  staff,
  jobCards = [],
  onReturnTool,
  onViewDetails,
  onViewToolDetails
}: LoansTableProps) {
  const getStatusBadgeVariant = (status: LoanStatus) => {
    switch (status) {
      case LoanStatus.ACTIVE:
        return "default";
      case LoanStatus.RETURNED:
        return "secondary";
      case LoanStatus.OVERDUE:
        return "destructive";
      case LoanStatus.CANCELLED:
        return "outline";
      default:
        return "secondary";
    }
  };

  const isOverdue = (loan: Loan) => {
    return loan.status === LoanStatus.ACTIVE &&
      new Date() > loan.expectedReturnDate;
  };

  return (
    <div className="border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/30 hover:bg-muted/50 transition-colors">
            <TableHead>Tool</TableHead>
            <TableHead>Borrower</TableHead>
            <TableHead>Borrowed Date</TableHead>
            <TableHead>Expected Return</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Quantity</TableHead>
            <TableHead>Job Card / Purpose</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loans.map((loan) => {
            const tool = tools.find((t) => t.id === loan.toolId);
            const staffMember = staff.find((s) => s.id === loan.staffId);

            if (!tool || !staffMember) return null;

            const overdue = isOverdue(loan);

            return (
              <TableRow
                key={loan.id}
                className={cn(
                  "hover:bg-accent/50 transition-colors duration-200 cursor-pointer group",
                  overdue ? "bg-destructive/5 hover:bg-destructive/10" : ""
                )}
              >
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                      <Package2 className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <div className="font-medium">
                        <button
                          onClick={() => onViewToolDetails?.(tool)}
                          className="text-primary hover:text-primary/80 hover:underline transition-colors duration-200"
                        >
                          {tool.name}
                        </button>
                      </div>
                      <div className="text-sm text-muted-foreground flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {tool.location}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <div className="font-medium">{staffMember.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {staffMember.role}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    {format(loan.borrowedAt, "MMM dd, yyyy")}
                    <div className="text-muted-foreground">
                      {formatDistanceToNow(loan.borrowedAt, { addSuffix: true })}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    {format(loan.expectedReturnDate, "MMM dd, yyyy")}
                    {overdue && (
                      <div className="text-destructive text-xs flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDistanceToNow(loan.expectedReturnDate)} overdue
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={getStatusBadgeVariant(loan.status)}>
                    {loan.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className="font-medium">{loan.quantity}</span>
                </TableCell>
                <TableCell>
                  {loan.jobCardId && jobCards.length > 0 ? (
                    <div className="space-y-2">
                      {jobCards
                        .filter(job => job.id === loan.jobCardId)
                        .map((job) => (
                          <div key={job.id} className="bg-accent/30 p-3 rounded-lg border">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-medium text-sm text-foreground">{job.title}</h4>
                              <div className="flex gap-1">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${job.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                                    job.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                                      job.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                        'bg-green-100 text-green-800'
                                  }`}>
                                  {job.priority}
                                </span>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${job.status === 'in_progress' ? 'bg-purple-100 text-purple-800' :
                                    job.status === 'completed' ? 'bg-green-100 text-green-800' :
                                      job.status === 'planned' ? 'bg-blue-100 text-blue-800' :
                                        'bg-gray-100 text-gray-800'
                                  }`}>
                                  {job.status.replace('_', ' ')}
                                </span>
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                              {job.description}
                            </p>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                <span>{job.estimatedDuration}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                <span>{job.location}</span>
                              </div>
                            </div>
                            {job.projectCode && (
                              <div className="mt-2 text-xs font-mono text-primary">
                                Project: {job.projectCode}
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  ) : loan.purpose ? (
                    <div className="bg-muted/50 p-3 rounded-lg">
                      <div className="text-sm font-medium text-foreground mb-1">Purpose:</div>
                      <div className="text-sm text-muted-foreground">{loan.purpose}</div>
                    </div>
                  ) : (
                    <div className="text-sm text-muted-foreground italic">
                      No job details provided
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onViewDetails?.(loan)}
                      className="hover:scale-105 transition-transform duration-200"
                    >
                      Details
                    </Button>
                    {loan.status === LoanStatus.ACTIVE && (
                      <Button
                        size="sm"
                        onClick={() => onReturnTool?.(loan)}
                        variant={overdue ? "destructive" : "default"}
                        className="hover:scale-105 transition-transform duration-200 shadow-sm hover:shadow-md"
                      >
                        Return
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      {loans.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          No loan records found.
        </div>
      )}
    </div>
  );
}