import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { JobCardsPage } from "@/components/jobcards/JobCardsPage";
import { Header } from "@/components/layout/Header";
import { Sidebar, ViewType } from "@/components/layout/Sidebar";
import { LoansTable } from "@/components/loans/LoansTable";
import { BorrowToolModal } from "@/components/modals/BorrowToolModal";
import { ReturnToolModal } from "@/components/modals/ReturnToolModal";
import { ReportsPage } from "@/components/reports/ReportsPage";
import { ToolLocationSearch } from "@/components/search/ToolLocationSearch";
import { SettingsPage } from "@/components/settings/SettingsPage";
import { StaffDetails } from "@/components/staff/StaffDetails";
import { ToolDetails } from "@/components/tools/ToolDetails";
import { ToolsTable } from "@/components/tools/ToolsTable";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { jobCards as initialJobCards, loans as initialLoans, tools as initialTools, staffMembers } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { InventoryStats, JobCardData, Loan, LoanStatus, Staff, Tool, ToolStatus, UserRole } from "@/types/inventory";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const Index = () => {
  const { user, role, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [currentView, setCurrentView] = useState<ViewType>("dashboard");
  const [tools, setTools] = useState<Tool[]>(initialTools);
  const [loans, setLoans] = useState<Loan[]>(initialLoans);
  const [jobCards, setJobCards] = useState<JobCardData[]>(initialJobCards);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedToolForDetails, setSelectedToolForDetails] = useState<Tool | null>(null);
  const [selectedStaffForDetails, setSelectedStaffForDetails] = useState<Staff | null>(null);

  // Modal states
  const [borrowModalOpen, setBorrowModalOpen] = useState(false);
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);

  // Filter data based on search query
  const filteredTools = useMemo(() => {
    if (!searchQuery) return tools;
    return tools.filter(tool =>
      tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.subtype.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [tools, searchQuery]);

  const filteredStaff = useMemo(() => {
    if (!searchQuery) return staffMembers;
    return staffMembers.filter(staff =>
      staff.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (staff.email && staff.email.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [searchQuery]);

  const filteredLoans = useMemo(() => {
    // Filter out returned loans and apply search
    const activeLoans = loans.filter(loan => loan.status !== LoanStatus.RETURNED);
    if (!searchQuery) return activeLoans;

    return activeLoans.filter(loan => {
      const tool = tools.find(t => t.id === loan.toolId);
      const staff = staffMembers.find(s => s.id === loan.staffId);
      return (
        tool?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        staff?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        loan.purpose?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });
  }, [loans, tools, searchQuery]);

  // Calculate inventory stats
  const stats: InventoryStats = useMemo(() => {
    const totalTools = tools.reduce((sum, tool) => sum + tool.totalQuantity, 0);
    const availableTools = tools.reduce((sum, tool) => sum + tool.availableQuantity, 0);
    const toolsInUse = totalTools - availableTools;
    const overdueLoans = loans.filter(loan =>
      loan.status === LoanStatus.ACTIVE && new Date() > loan.expectedReturnDate
    ).length;

    return {
      totalTools,
      availableTools,
      toolsInUse,
      overdueLoans,
      activeStaff: staffMembers.filter(s => s.isActive).length,
    };
  }, [tools, loans]);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="flex items-center justify-center min-h-screen">
          <div className="space-y-4 w-full max-w-md">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const handleBorrowTool = (tool: Tool) => {
    setSelectedTool(tool);
    setBorrowModalOpen(true);
  };

  const handleReturnTool = (loan: Loan) => {
    setSelectedLoan(loan);
    setReturnModalOpen(true);
  };

  const processBorrow = (data: {
    toolId: string;
    staffId: string;
    quantity: number;
    expectedReturnDate: Date;
    purpose: string;
    notes?: string;
    jobCard?: JobCardData;
    borrowerRemarks?: string;
    storekeeperRemarks?: string;
  }) => {
    // Create job card if provided
    if (data.jobCard) {
      setJobCards(prev => [data.jobCard!, ...prev]);
    }

    // Create new loan
    const newLoan: Loan = {
      id: `L${(loans.length + 1).toString().padStart(3, '0')}`,
      toolId: data.toolId,
      staffId: data.staffId,
      borrowedAt: new Date(),
      expectedReturnDate: data.expectedReturnDate,
      quantity: data.quantity,
      purpose: data.purpose,
      notes: data.notes,
      status: LoanStatus.ACTIVE,
      jobCardId: data.jobCard?.id,
      borrowerRemarks: data.borrowerRemarks,
      storekeeperRemarks: data.storekeeperRemarks,
    };

    // Update tool availability
    setTools(prev => prev.map(tool =>
      tool.id === data.toolId
        ? { ...tool, availableQuantity: tool.availableQuantity - data.quantity }
        : tool
    ));

    // Add loan
    setLoans(prev => [newLoan, ...prev]);

    const staff = staffMembers.find(s => s.id === data.staffId);
    const tool = tools.find(t => t.id === data.toolId);

    toast({
      title: "Tool Borrowed Successfully",
      description: `${tool?.name} issued to ${staff?.name}`,
    });
  };

  const processReturn = (data: {
    loanId: string;
    toolCondition: ToolStatus;
    returnNotes?: string;
    returnBorrowerConfirmation?: boolean;
    returnStorekeeperConfirmation?: boolean;
    damagePhotoUrl?: string;
  }) => {
    const loan = loans.find(l => l.id === data.loanId);
    if (!loan) return;

    // Update loan status
    setLoans(prev => prev.map(l =>
      l.id === data.loanId
        ? {
          ...l,
          status: LoanStatus.RETURNED,
          returnedAt: new Date(),
          returnBorrowerConfirmation: data.returnBorrowerConfirmation ?? l.returnBorrowerConfirmation,
          returnStorekeeperConfirmation: data.returnStorekeeperConfirmation ?? l.returnStorekeeperConfirmation,
          damagePhotoUrl: data.damagePhotoUrl ?? l.damagePhotoUrl,
          notes: data.returnNotes || l.notes,
        }
        : l
    ));

    // Update tool availability and status
    setTools(prev => prev.map(tool =>
      tool.id === loan.toolId
        ? {
          ...tool,
          availableQuantity: tool.availableQuantity + loan.quantity,
          status: data.toolCondition
        }
        : tool
    ));

    const staff = staffMembers.find(s => s.id === loan.staffId);
    const tool = tools.find(t => t.id === loan.toolId);

    toast({
      title: "Tool Returned Successfully",
      description: `${tool?.name} returned by ${staff?.name}`,
    });
  };

  const renderContent = () => {
    switch (currentView) {
      case "dashboard":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold mb-2">Dashboard</h2>
              <p className="text-muted-foreground">
                Overview of your inventory management system
              </p>
            </div>

            <StatsCards stats={stats} />

            <div className="grid gap-6 md:grid-cols-2">
              <RecentActivity loans={loans} tools={tools} staff={staffMembers} jobCards={jobCards} />

              <Card>
                <CardHeader>
                  <CardTitle>System Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Active Staff Members</span>
                    <Badge variant="secondary">{stats.activeStaff}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Tool Categories</span>
                    <Badge variant="secondary">7</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Locations</span>
                    <Badge variant="secondary">12</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Maintenance Required</span>
                    <Badge variant="outline">
                      {tools.filter(t => t.status === ToolStatus.MAINTENANCE).length}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      case "tools":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold mb-2">Tools Inventory</h2>
              <p className="text-muted-foreground">
                Manage and track all tools in your inventory
              </p>
            </div>

            <ToolsTable
              tools={filteredTools}
              onBorrowTool={handleBorrowTool}
              onViewDetails={setSelectedToolForDetails}
            />
          </div>
        );

      case "loans":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold mb-2">Loan Management</h2>
              <p className="text-muted-foreground">
                Track borrowed and returned tools
              </p>
            </div>

            <LoansTable
              loans={filteredLoans}
              tools={tools}
              staff={staffMembers}
              jobCards={jobCards}
              onReturnTool={(loan) => {
                if (role === UserRole.ADMIN || role === UserRole.STOREKEEPER) {
                  handleReturnTool(loan);
                }
              }}
              onViewDetails={(loan) => {
                const tool = tools.find(t => t.id === loan.toolId);
                if (tool) setSelectedToolForDetails(tool);
              }}
              onViewToolDetails={setSelectedToolForDetails}
            />
          </div>
        );

      case "jobcards":
        return (
          <JobCardsPage
            jobCards={jobCards}
          />
        );

      case "reports":
        return (
          <ReportsPage
            tools={tools}
            staff={staffMembers}
            loans={loans}
          />
        );

      case "settings":
        return <SettingsPage />;

      case "search":
        return (
          <ToolLocationSearch
            tools={tools}
            staff={staffMembers}
            loans={loans}
          />
        );

      case "staff":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold mb-2">Staff Management</h2>
              <p className="text-muted-foreground">
                Manage staff members and their access
              </p>
            </div>

            <Card>
              <CardContent className="p-6">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {filteredStaff.filter(s => s.isActive).map((member) => (
                    <div
                      key={member.id}
                      className="p-4 border rounded-lg cursor-pointer hover:bg-accent transition-colors"
                      onClick={() => setSelectedStaffForDetails(member)}
                    >
                      <div className="font-medium">{member.name}</div>
                      <div className="text-sm text-muted-foreground mb-2">
                        {member.role}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {member.department}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {member.email}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold mb-2">Page Not Found</h2>
              <p className="text-muted-foreground">
                This section is under development
              </p>
            </div>
          </div>
        );
    }
  };

  // Show tool details if a tool is selected
  if (selectedToolForDetails) {
    return (
      <div className="min-h-screen bg-background">
        <Header
          onSearch={setSearchQuery}
          loans={loans}
          tools={tools}
          staff={staffMembers}
        />

        <div className="flex">
          <Sidebar currentView={currentView} onViewChange={setCurrentView} />

          <main className="flex-1 p-6">
            <ToolDetails
              tool={selectedToolForDetails}
              loans={loans}
              staff={staffMembers}
              jobCards={jobCards}
              onBack={() => setSelectedToolForDetails(null)}
              onBorrowTool={handleBorrowTool}
            />
          </main>
        </div>
      </div>
    );
  }

  // Show staff details if a staff member is selected
  if (selectedStaffForDetails) {
    return (
      <div className="min-h-screen bg-background">
        <Header
          onSearch={setSearchQuery}
          loans={loans}
          tools={tools}
          staff={staffMembers}
        />

        <div className="flex">
          <Sidebar currentView={currentView} onViewChange={setCurrentView} />

          <main className="flex-1 p-6">
            <StaffDetails
              staff={selectedStaffForDetails}
              loans={loans}
              tools={tools}
              onBack={() => setSelectedStaffForDetails(null)}
            />
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        onSearch={setSearchQuery}
        loans={loans}
        tools={tools}
        staff={staffMembers}
      />

      <div className="flex">
        <Sidebar currentView={currentView} onViewChange={setCurrentView} />

        <main className="flex-1 p-6">
          {renderContent()}
        </main>
      </div>

      <BorrowToolModal
        isOpen={borrowModalOpen}
        onClose={() => setBorrowModalOpen(false)}
        tool={selectedTool}
        staff={staffMembers}
        onBorrow={processBorrow}
      />

      <ReturnToolModal
        isOpen={returnModalOpen}
        onClose={() => setReturnModalOpen(false)}
        loan={selectedLoan}
        tool={selectedLoan ? tools.find(t => t.id === selectedLoan.toolId) || null : null}
        staff={selectedLoan ? staffMembers.find(s => s.id === selectedLoan.staffId) || null : null}
        onReturn={processReturn}
      />
    </div>
  );
};

export default Index;
