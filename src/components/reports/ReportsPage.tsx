import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, FileText, Users, Package, Clock } from "lucide-react";
import { Tool, Staff, Loan, LoanStatus, ToolStatus, ToolCategory } from "@/types/inventory";
import { format } from "date-fns";

interface ReportsPageProps {
  tools: Tool[];
  staff: Staff[];
  loans: Loan[];
}

export function ReportsPage({ tools, staff, loans }: ReportsPageProps) {
  const reports = useMemo(() => {
    // Borrowed vs Returned Tools
    const borrowedTools = loans.filter(loan => loan.status === LoanStatus.ACTIVE).length;
    const returnedTools = loans.filter(loan => loan.status === LoanStatus.RETURNED).length;
    const overdueTools = loans.filter(loan => 
      loan.status === LoanStatus.ACTIVE && new Date() > loan.expectedReturnDate
    ).length;

    // Tool Availability by Category
    const categoryStats = Object.values(ToolCategory).map(category => {
      const categoryTools = tools.filter(tool => tool.category === category);
      const total = categoryTools.reduce((sum, tool) => sum + tool.totalQuantity, 0);
      const available = categoryTools.reduce((sum, tool) => sum + tool.availableQuantity, 0);
      
      return {
        category,
        total,
        available,
        inUse: total - available,
        utilizationRate: total > 0 ? ((total - available) / total * 100).toFixed(1) : "0"
      };
    });

    // Staff Activity
    const staffActivity = staff.map(member => {
      const memberLoans = loans.filter(loan => loan.staffId === member.id);
      const activeLoans = memberLoans.filter(loan => loan.status === LoanStatus.ACTIVE);
      const returnedLoans = memberLoans.filter(loan => loan.status === LoanStatus.RETURNED);
      const overdueLoans = memberLoans.filter(loan => 
        loan.status === LoanStatus.ACTIVE && new Date() > loan.expectedReturnDate
      );

      return {
        ...member,
        totalLoans: memberLoans.length,
        activeLoans: activeLoans.length,
        returnedLoans: returnedLoans.length,
        overdueLoans: overdueLoans.length,
        lastActivity: memberLoans.length > 0 
          ? format(new Date(Math.max(...memberLoans.map(l => l.borrowedAt.getTime()))), 'MMM dd, yyyy')
          : 'No activity'
      };
    });

    // Most Used Tools
    const toolUsage = tools.map(tool => {
      const toolLoans = loans.filter(loan => loan.toolId === tool.id);
      const totalBorrows = toolLoans.length;
      const currentlyBorrowed = toolLoans.filter(loan => loan.status === LoanStatus.ACTIVE).length;
      
      return {
        ...tool,
        totalBorrows,
        currentlyBorrowed,
        utilizationRate: tool.totalQuantity > 0 
          ? ((tool.totalQuantity - tool.availableQuantity) / tool.totalQuantity * 100).toFixed(1)
          : "0"
      };
    }).sort((a, b) => b.totalBorrows - a.totalBorrows);

    // Recent Activity
    const recentLoans = loans
      .sort((a, b) => b.borrowedAt.getTime() - a.borrowedAt.getTime())
      .slice(0, 10);

    return {
      borrowedTools,
      returnedTools,
      overdueTools,
      categoryStats,
      staffActivity: staffActivity.sort((a, b) => b.totalLoans - a.totalLoans),
      toolUsage: toolUsage.slice(0, 10),
      recentLoans
    };
  }, [tools, staff, loans]);

  const exportAllReports = () => {
    // Create CSV content for all reports
    const csvContent = generateAllReportsCSV(reports, tools, staff);
    
    // Create and download the file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `inventory_reports_${format(new Date(), 'yyyy-MM-dd')}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const generateAllReportsCSV = (reports: any, tools: Tool[], staff: Staff[]) => {
    let csv = 'Inventory Management System - Full Report\n';
    csv += `Generated on: ${format(new Date(), 'MMMM dd, yyyy HH:mm')}\n\n`;

    // Summary Statistics
    csv += 'SUMMARY STATISTICS\n';
    csv += 'Metric,Count\n';
    csv += `Currently Borrowed,${reports.borrowedTools}\n`;
    csv += `Tools Returned,${reports.returnedTools}\n`;
    csv += `Overdue Tools,${reports.overdueTools}\n`;
    csv += `Active Staff,${staff.filter(s => s.isActive).length}\n\n`;

    // Category Statistics
    csv += 'TOOL UTILIZATION BY CATEGORY\n';
    csv += 'Category,Total Tools,Available,In Use,Utilization Rate\n';
    reports.categoryStats.forEach((cat: any) => {
      csv += `${cat.category},${cat.total},${cat.available},${cat.inUse},${cat.utilizationRate}%\n`;
    });
    csv += '\n';

    // Staff Activity
    csv += 'STAFF ACTIVITY SUMMARY\n';
    csv += 'Name,Role,Department,Total Loans,Active Loans,Returned Loans,Overdue Loans\n';
    reports.staffActivity.forEach((staff: any) => {
      csv += `${staff.name},${staff.role},${staff.department},${staff.totalLoans},${staff.activeLoans},${staff.returnedLoans},${staff.overdueLoans}\n`;
    });
    csv += '\n';

    // Tool Usage
    csv += 'MOST USED TOOLS\n';
    csv += 'Tool Name,Category,Total Borrows,Currently Borrowed,Utilization Rate\n';
    reports.toolUsage.forEach((tool: any) => {
      csv += `${tool.name},${tool.category},${tool.totalBorrows},${tool.currentlyBorrowed},${tool.utilizationRate}%\n`;
    });

    return csv;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2">Reports & Analytics</h2>
          <p className="text-muted-foreground">
            Comprehensive insights into inventory usage and staff activity
          </p>
        </div>
        <Button onClick={exportAllReports} className="gap-2">
          <Download className="h-4 w-4" />
          Export All Reports
        </Button>
      </div>

      {/* Summary Statistics */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Currently Borrowed</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{reports.borrowedTools}</div>
            <p className="text-xs text-muted-foreground">Active loans</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tools Returned</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{reports.returnedTools}</div>
            <p className="text-xs text-muted-foreground">Completed loans</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Tools</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{reports.overdueTools}</div>
            <p className="text-xs text-muted-foreground">Need immediate attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Staff</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{staff.filter(s => s.isActive).length}</div>
            <p className="text-xs text-muted-foreground">Registered users</p>
          </CardContent>
        </Card>
      </div>

      {/* Tool Category Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Tool Utilization by Category</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {reports.categoryStats.map((category) => (
              <div key={category.category} className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="font-medium">{category.category}</div>
                  <div className="text-sm text-muted-foreground">
                    {category.available} of {category.total} available
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Badge variant="outline">
                    {category.utilizationRate}% utilization
                  </Badge>
                  <div className="text-right">
                    <div className="text-sm font-medium">{category.inUse} in use</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Staff Activity Report */}
        <Card>
          <CardHeader>
            <CardTitle>Staff Activity Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {reports.staffActivity.slice(0, 8).map((member) => (
                <div key={member.id} className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="font-medium">{member.name}</div>
                    <div className="text-sm text-muted-foreground">{member.role}</div>
                  </div>
                  <div className="text-right space-y-1">
                    <div className="text-sm">
                      <span className="font-medium">{member.activeLoans}</span> active
                      {member.overdueLoans > 0 && (
                        <span className="text-destructive ml-2">
                          ({member.overdueLoans} overdue)
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {member.totalLoans} total loans
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Most Used Tools */}
        <Card>
          <CardHeader>
            <CardTitle>Most Used Tools</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {reports.toolUsage.map((tool) => (
                <div key={tool.id} className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="font-medium">{tool.name}</div>
                    <div className="text-sm text-muted-foreground">{tool.category}</div>
                  </div>
                  <div className="text-right space-y-1">
                    <div className="text-sm">
                      <span className="font-medium">{tool.totalBorrows}</span> loans
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {tool.utilizationRate}% utilization
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Loan Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {reports.recentLoans.map((loan) => {
              const tool = tools.find(t => t.id === loan.toolId);
              const staffMember = staff.find(s => s.id === loan.staffId);
              
              return (
                <div key={loan.id} className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="font-medium">{tool?.name}</div>
                    <div className="text-sm text-muted-foreground">
                      Borrowed by {staffMember?.name} on {format(loan.borrowedAt, 'MMM dd, yyyy')}
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant={
                      loan.status === LoanStatus.RETURNED ? "secondary" :
                      new Date() > loan.expectedReturnDate ? "destructive" : "default"
                    }>
                      {loan.status}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}