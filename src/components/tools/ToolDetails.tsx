import { JobCardCompact } from "@/components/cards/JobCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDisplayToolId } from "@/lib/format";
import { JobCardData, Loan, LoanStatus, Staff, Tool } from "@/types/inventory";
import { format } from "date-fns";
import { ArrowLeft, Calendar, Clock, MapPin, Package, User } from "lucide-react";

interface ToolDetailsProps {
  tool: Tool;
  loans: Loan[];
  staff: Staff[];
  jobCards?: JobCardData[];
  onBack: () => void;
  onBorrowTool: (tool: Tool) => void;
}

export function ToolDetails({ tool, loans, staff, jobCards = [], onBack, onBorrowTool }: ToolDetailsProps) {
  const toolLoans = loans.filter(loan => loan.toolId === tool.id);
  const activeLoans = toolLoans.filter(loan => loan.status === LoanStatus.ACTIVE);
  const loanHistory = toolLoans
    .sort((a, b) => b.borrowedAt.getTime() - a.borrowedAt.getTime())
    .slice(0, 10);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Available":
        return "bg-success text-success-foreground";
      case "In Use":
        return "bg-primary text-primary-foreground";
      case "Maintenance":
        return "bg-warning text-warning-foreground";
      case "Out of Order":
        return "bg-destructive text-destructive-foreground";
      default:
        return "bg-secondary text-secondary-foreground";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" onClick={onBack} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Tools
        </Button>
        <div className="flex-1">
          <h2 className="text-3xl font-bold">{tool.name}</h2>
          <p className="text-muted-foreground">{tool.category} - {tool.type} • ID: {getDisplayToolId(tool)}</p>
        </div>
        {tool.availableQuantity > 0 && (
          <Button onClick={() => onBorrowTool(tool)} className="gap-2">
            <Package className="h-4 w-4" />
            Borrow Tool
          </Button>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Tool Information */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Tool Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {tool.imageUrl && (
              <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                <img
                  src={tool.imageUrl}
                  alt={tool.name}
                  className="max-w-full max-h-full object-cover rounded-lg"
                />
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Category</label>
                <p className="text-lg">{tool.category}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Type</label>
                <p className="text-lg">{tool.type}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Subtype</label>
                <p className="text-lg">{tool.subtype}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Status</label>
                <Badge className={getStatusColor(tool.status)}>{tool.status}</Badge>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Location</label>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <p className="text-lg">{tool.location}</p>
                </div>
              </div>
              {tool.locationType && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Location Type</label>
                  <p className="text-lg">{tool.locationType}</p>
                </div>
              )}
              {tool.serialNumber && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Serial Number</label>
                  <p className="text-lg font-mono">{tool.serialNumber}</p>
                </div>
              )}
              {(tool.lastUpdatedBy || tool.lastUpdatedAt) && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Last Updated</label>
                  <div className="text-sm text-muted-foreground">
                    {tool.lastUpdatedBy && <div>By: <span className="font-medium">{tool.lastUpdatedBy}</span></div>}
                    {tool.lastUpdatedAt && <div>At: {new Date(tool.lastUpdatedAt).toLocaleString()}</div>}
                  </div>
                </div>
              )}
            </div>

            {tool.description && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">Description</label>
                <p className="text-base leading-relaxed">{tool.description}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Availability & Statistics */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Availability</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">
                  {tool.availableQuantity}
                </div>
                <p className="text-sm text-muted-foreground">
                  of {tool.totalQuantity} available
                </p>
              </div>

              <div className="w-full bg-secondary rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{
                    width: `${(tool.availableQuantity / tool.totalQuantity) * 100}%`
                  }}
                />
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Total Quantity:</span>
                  <span className="font-medium">{tool.totalQuantity}</span>
                </div>
                <div className="flex justify-between">
                  <span>Available:</span>
                  <span className="font-medium text-success">{tool.availableQuantity}</span>
                </div>
                <div className="flex justify-between">
                  <span>In Use:</span>
                  <span className="font-medium text-primary">
                    {tool.totalQuantity - tool.availableQuantity}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Usage Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Total Loans:</span>
                  <span className="font-medium">{toolLoans.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Active Loans:</span>
                  <span className="font-medium">{activeLoans.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Utilization Rate:</span>
                  <span className="font-medium">
                    {tool.totalQuantity > 0
                      ? Math.round(((tool.totalQuantity - tool.availableQuantity) / tool.totalQuantity) * 100)
                      : 0}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Current Borrowers */}
      {activeLoans.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Current Borrowers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activeLoans.map((loan) => {
                const borrower = staff.find(s => s.id === loan.staffId);
                const isOverdue = new Date() > loan.expectedReturnDate;

                // Find associated job card
                const associatedJobCard = jobCards.find(job => job.id === loan.jobCardId);

                return (
                  <div key={loan.id} className="p-4 border rounded-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{borrower?.name}</span>
                          <Badge variant="outline">{borrower?.role}</Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Borrowed {loan.quantity} unit(s) on {format(loan.borrowedAt, 'MMM dd, yyyy')}
                        </div>
                      </div>
                      <div className="text-right space-y-1">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className={`text-sm ${isOverdue ? 'text-destructive font-medium' : ''}`}>
                            Due: {format(loan.expectedReturnDate, 'MMM dd, yyyy')}
                          </span>
                        </div>
                        {isOverdue && (
                          <Badge variant="destructive" className="gap-1">
                            <Clock className="h-3 w-3" />
                            Overdue
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Job Card Information */}
                    {associatedJobCard ? (
                      <div className="bg-accent/30 p-3 rounded-lg border-l-4 border-l-primary">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium text-sm text-foreground">{associatedJobCard.title}</h4>
                          <div className="flex gap-1">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${associatedJobCard.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                              associatedJobCard.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                                associatedJobCard.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-green-100 text-green-800'
                              }`}>
                              {associatedJobCard.priority}
                            </span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${associatedJobCard.status === 'in_progress' ? 'bg-purple-100 text-purple-800' :
                              associatedJobCard.status === 'completed' ? 'bg-green-100 text-green-800' :
                                associatedJobCard.status === 'planned' ? 'bg-blue-100 text-blue-800' :
                                  'bg-gray-100 text-gray-800'
                              }`}>
                              {associatedJobCard.status.replace('_', ' ')}
                            </span>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground mb-2">
                          {associatedJobCard.description}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{associatedJobCard.estimatedDuration}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            <span>{associatedJobCard.location}</span>
                          </div>
                          {associatedJobCard.projectCode && (
                            <div className="font-mono text-primary">
                              {associatedJobCard.projectCode}
                            </div>
                          )}
                        </div>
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
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Associated Job Cards */}
      {tool.jobCardId && jobCards.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Associated Job Cards</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {jobCards
                .filter(job => job.toolsRequired.includes(tool.name))
                .map((job) => (
                  <JobCardCompact key={job.id} job={job} />
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Loan History */}
      <Card>
        <CardHeader>
          <CardTitle>Loan History</CardTitle>
        </CardHeader>
        <CardContent>
          {loanHistory.length > 0 ? (
            <div className="space-y-4">
              {loanHistory.map((loan) => {
                const borrower = staff.find(s => s.id === loan.staffId);

                return (
                  <div key={loan.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{borrower?.name}</span>
                        <Badge variant="outline">{borrower?.role}</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {loan.quantity} unit(s) • {format(loan.borrowedAt, 'MMM dd, yyyy')} - {' '}
                        {loan.returnedAt
                          ? format(loan.returnedAt, 'MMM dd, yyyy')
                          : `Due ${format(loan.expectedReturnDate, 'MMM dd, yyyy')}`
                        }
                      </div>
                      {loan.purpose && (
                        <div className="text-sm text-muted-foreground">
                          Purpose: {loan.purpose}
                        </div>
                      )}
                    </div>
                    <Badge variant={
                      loan.status === LoanStatus.RETURNED ? "secondary" :
                        loan.status === LoanStatus.OVERDUE ? "destructive" : "default"
                    }>
                      {loan.status}
                    </Badge>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No loan history available for this tool.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}