import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loan, Staff, Tool } from "@/types/inventory";
import { Activity, ArrowLeft, Building2, ClipboardList, Mail, Phone, UserCheck } from "lucide-react";

interface StaffDetailsProps {
  staff: Staff;
  loans: Loan[];
  tools: Tool[];
  onBack: () => void;
}

export function StaffDetails({ staff, loans, tools, onBack }: StaffDetailsProps) {
  const staffLoans = loans.filter(loan => loan.staffId === staff.id);
  const activeLoans = staffLoans.filter(loan => loan.status === "Active" || loan.status === "Overdue");
  const totalLoans = staffLoans.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h2 className="text-3xl font-bold">{staff.name}</h2>
          <p className="text-muted-foreground">Staff Member Details</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <UserCheck className="w-5 h-5" />
              <span>Personal Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Full Name</span>
              <span className="text-sm">{staff.name}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Role</span>
              <Badge variant="secondary">{staff.role}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Department</span>
              <span className="text-sm flex items-center space-x-1">
                <Building2 className="w-4 h-4" />
                <span>{staff.department}</span>
              </span>
            </div>
            {staff.email && (
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Email</span>
                <span className="text-sm flex items-center space-x-1">
                  <Mail className="w-4 h-4" />
                  <span>{staff.email}</span>
                </span>
              </div>
            )}
            {staff.phone && (
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Phone</span>
                <span className="text-sm flex items-center space-x-1">
                  <Phone className="w-4 h-4" />
                  <span>{staff.phone}</span>
                </span>
              </div>
            )}
            {staff.assignedProjects && staff.assignedProjects.length > 0 && (
              <div>
                <span className="text-sm font-medium">Assigned Projects</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {staff.assignedProjects.map((code, idx) => (
                    <Badge key={idx} variant="outline" className="font-mono text-xs">{code}</Badge>
                  ))}
                </div>
              </div>
            )}
            {staff.performanceNotes && (
              <div>
                <span className="text-sm font-medium">Performance Notes</span>
                <p className="text-sm text-muted-foreground mt-1">{staff.performanceNotes}</p>
              </div>
            )}
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Status</span>
              <Badge variant={staff.isActive ? "default" : "destructive"}>
                {staff.isActive ? "Active" : "Inactive"}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="w-5 h-5" />
              <span>Loan Statistics</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Total Loans</span>
              <Badge variant="outline">{totalLoans}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Active Loans</span>
              <Badge variant="default">{activeLoans.length}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Completed Loans</span>
              <Badge variant="secondary">{totalLoans - activeLoans.length}</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><ClipboardList className="w-4 h-4" /> Loan History</CardTitle>
        </CardHeader>
        <CardContent>
          {staffLoans.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No loan history found for this staff member.
            </p>
          ) : (
            <div className="space-y-4">
              {staffLoans
                .slice()
                .sort((a, b) => b.borrowedAt.getTime() - a.borrowedAt.getTime())
                .slice(0, 10)
                .map((loan) => {
                  const tool = tools.find(t => t.id === loan.toolId);
                  return (
                    <div key={loan.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="font-medium">{tool?.name || 'Unknown Tool'}</div>
                        <div className="text-sm text-muted-foreground">
                          Borrowed: {loan.borrowedAt.toLocaleDateString()}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Expected Return: {loan.expectedReturnDate.toLocaleDateString()}
                        </div>
                        {loan.returnedAt && (
                          <div className="text-sm text-muted-foreground">
                            Returned: {loan.returnedAt.toLocaleDateString()}
                          </div>
                        )}
                        {loan.purpose && (
                          <div className="text-sm text-muted-foreground">Purpose: {loan.purpose}</div>
                        )}
                        {(loan.borrowerRemarks || loan.storekeeperRemarks) && (
                          <div className="text-xs text-muted-foreground mt-1">
                            {loan.borrowerRemarks && <div>Borrower: {loan.borrowerRemarks}</div>}
                            {loan.storekeeperRemarks && <div>Storekeeper: {loan.storekeeperRemarks}</div>}
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <Badge
                          variant={
                            loan.status === "Active" ? "default" :
                              loan.status === "Returned" ? "secondary" :
                                loan.status === "Overdue" ? "destructive" : "outline"
                          }
                        >
                          {loan.status}
                        </Badge>
                        <div className="text-sm text-muted-foreground mt-1">
                          Qty: {loan.quantity}
                        </div>
                        {loan.damagePhotoUrl && (
                          <div className="mt-2">
                            <a href={loan.damagePhotoUrl} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline">View damage photo</a>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}