import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { JobCardData, Staff, Tool } from "@/types/inventory";
import { addDays, format } from "date-fns";
import { Package2, User } from "lucide-react";
import { useEffect, useState } from "react";

interface BorrowToolModalProps {
  isOpen: boolean;
  onClose: () => void;
  tool: Tool | null;
  staff: Staff[];
  onBorrow: (data: {
    toolId: string;
    staffId: string;
    quantity: number;
    expectedReturnDate: Date;
    purpose: string;
    notes?: string;
    jobCard?: JobCardData;
    borrowerRemarks?: string;
    storekeeperRemarks?: string;
  }) => void;
}

export function BorrowToolModal({
  isOpen,
  onClose,
  tool,
  staff,
  onBorrow,
}: BorrowToolModalProps) {
  const [selectedStaffId, setSelectedStaffId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [expectedReturnDate, setExpectedReturnDate] = useState(
    format(addDays(new Date(), 3), "yyyy-MM-dd")
  );
  const [purpose, setPurpose] = useState("");
  const [notes, setNotes] = useState("");
  const [borrowerRemarks, setBorrowerRemarks] = useState("");
  const [storekeeperRemarks, setStorekeeperRemarks] = useState("");

  // Job card fields
  const [createJobCard, setCreateJobCard] = useState(false);
  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [projectCode, setProjectCode] = useState("");
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [estimatedDuration, setEstimatedDuration] = useState("");
  const [jobLocation, setJobLocation] = useState("");
  const [safetyRequirements, setSafetyRequirements] = useState("");
  const [jobNotes, setJobNotes] = useState("");
  const [jobDescriptionTouched, setJobDescriptionTouched] = useState(false);

  // Build a smart default title/description for the job card so the job card
  // clearly states what the staff has gone to do with the borrowed tool.
  useEffect(() => {
    if (!tool) return;
    if (!createJobCard) return;

    const selectedStaff = staff.find((s) => s.id === selectedStaffId);
    const staffName = selectedStaff?.name || "Staff";
    const qtyText = quantity > 1 ? `${quantity} x ` : "";
    const toolText = `${qtyText}${tool.name}`;
    const purposeText = purpose ? `for ${purpose}` : "";
    const locationText = (jobLocation || tool.location) ? ` at ${jobLocation || tool.location}` : "";

    const defaultTitle = purpose
      ? `${tool.name} – ${purpose}`
      : `${tool.name} usage`;

    const defaultDescription = `${staffName} to use ${toolText} ${purposeText}${locationText}.`.replace(/\s+/g, " ").trim();

    // Only set or update auto fields if user hasn't typed a custom description yet
    if (!jobTitle) {
      setJobTitle(defaultTitle);
    }

    if (!jobDescriptionTouched) {
      setJobDescription(defaultDescription);
    }
  }, [createJobCard, selectedStaffId, quantity, purpose, jobLocation, tool]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tool || !selectedStaffId || !purpose) return;

    // Create job card if requested
    let jobCard: JobCardData | undefined;
    if (createJobCard && jobTitle && jobDescription) {
      const selectedStaff = staff.find(s => s.id === selectedStaffId);
      jobCard = {
        id: `JC${Date.now()}`,
        title: jobTitle,
        description: jobDescription,
        projectCode: projectCode || undefined,
        priority,
        estimatedDuration,
        location: jobLocation || tool.location,
        assignedTo: selectedStaff?.name || "",
        status: 'planned',
        toolsRequired: [tool.name],
        safetyRequirements: safetyRequirements ? safetyRequirements.split('\n').filter(s => s.trim()) : undefined,
        notes: jobNotes || undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }

    onBorrow({
      toolId: tool.id,
      staffId: selectedStaffId,
      quantity,
      expectedReturnDate: new Date(expectedReturnDate),
      purpose,
      notes,
      jobCard,
      borrowerRemarks,
      storekeeperRemarks,
    });

    // Reset form
    setSelectedStaffId("");
    setQuantity(1);
    setPurpose("");
    setNotes("");
    setBorrowerRemarks("");
    setStorekeeperRemarks("");
    setExpectedReturnDate(format(addDays(new Date(), 3), "yyyy-MM-dd"));
    setCreateJobCard(false);
    setJobTitle("");
    setJobDescription("");
    setProjectCode("");
    setPriority('medium');
    setEstimatedDuration("");
    setJobLocation("");
    setSafetyRequirements("");
    setJobNotes("");
    onClose();
  };

  if (!tool) return null;

  const activeStaff = staff.filter((s) => s.isActive);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package2 className="w-5 h-5" />
            Borrow Tool
          </DialogTitle>
          <DialogDescription>
            Issue "{tool.name}" to a staff member
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-accent/50 p-4 rounded-lg">
            <h4 className="font-medium mb-2">Tool Details</h4>
            <div className="text-sm space-y-1">
              <div><strong>Name:</strong> {tool.name}</div>
              <div><strong>Location:</strong> {tool.location}</div>
              <div><strong>Available:</strong> {tool.availableQuantity} / {tool.totalQuantity}</div>
            </div>
          </div>

          <div>
            <Label htmlFor="staff">Select Staff Member</Label>
            <Select value={selectedStaffId} onValueChange={setSelectedStaffId} required>
              <SelectTrigger>
                <SelectValue placeholder="Choose staff member" />
              </SelectTrigger>
              <SelectContent>
                {activeStaff.map((member) => (
                  <SelectItem key={member.id} value={member.id}>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      <div>
                        <div className="font-medium">{member.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {member.role} • {member.department}
                        </div>
                      </div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="quantity">Quantity</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              max={tool.availableQuantity}
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value))}
              required
            />
          </div>

          <div>
            <Label htmlFor="returnDate">Expected Return Date</Label>
            <Input
              id="returnDate"
              type="date"
              value={expectedReturnDate}
              onChange={(e) => setExpectedReturnDate(e.target.value)}
              min={format(new Date(), "yyyy-MM-dd")}
              required
            />
          </div>

          <div>
            <Label htmlFor="purpose">Purpose</Label>
            <Input
              id="purpose"
              placeholder="e.g., Engine assembly project"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="Additional notes or special instructions"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="borrowerRemarks">Borrower Remarks</Label>
              <Textarea
                id="borrowerRemarks"
                placeholder="Borrower's comments (optional)"
                value={borrowerRemarks}
                onChange={(e) => setBorrowerRemarks(e.target.value)}
                rows={2}
              />
            </div>
            <div>
              <Label htmlFor="storekeeperRemarks">Storekeeper Remarks</Label>
              <Textarea
                id="storekeeperRemarks"
                placeholder="Storekeeper's comments (optional)"
                value={storekeeperRemarks}
                onChange={(e) => setStorekeeperRemarks(e.target.value)}
                rows={2}
              />
            </div>
          </div>

          {/* Job Card Section */}
          <div className="border-t pt-4">
            <div className="flex items-center space-x-2 mb-4">
              <input
                type="checkbox"
                id="createJobCard"
                checked={createJobCard}
                onChange={(e) => setCreateJobCard(e.target.checked)}
                className="rounded"
              />
              <Label htmlFor="createJobCard" className="text-sm font-medium">
                Create Job Card for this work
              </Label>
            </div>

            {createJobCard && (
              <div className="space-y-4 bg-accent/30 p-4 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="jobTitle">Job Title *</Label>
                    <Input
                      id="jobTitle"
                      placeholder="e.g., Engine Assembly - Phase 1"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      required={createJobCard}
                    />
                  </div>

                  <div>
                    <Label htmlFor="projectCode">Project Code</Label>
                    <Input
                      id="projectCode"
                      placeholder="e.g., ENG-2024-001"
                      value={projectCode}
                      onChange={(e) => setProjectCode(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="jobDescription">Job Description *</Label>
                  <Textarea
                    id="jobDescription"
                    placeholder="Describe the work to be performed..."
                    value={jobDescription}
                    onChange={(e) => {
                      if (!jobDescriptionTouched) setJobDescriptionTouched(true);
                      setJobDescription(e.target.value);
                    }}
                    rows={3}
                    required={createJobCard}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="priority">Priority</Label>
                    <Select value={priority} onValueChange={(value: any) => setPriority(value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="estimatedDuration">Estimated Duration</Label>
                    <Input
                      id="estimatedDuration"
                      placeholder="e.g., 2 hours, 1 day"
                      value={estimatedDuration}
                      onChange={(e) => setEstimatedDuration(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="jobLocation">Work Location</Label>
                    <Input
                      id="jobLocation"
                      placeholder="e.g., Workshop A, Bay 3"
                      value={jobLocation}
                      onChange={(e) => setJobLocation(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="safetyRequirements">Safety Requirements</Label>
                  <Textarea
                    id="safetyRequirements"
                    placeholder="List safety requirements (one per line)..."
                    value={safetyRequirements}
                    onChange={(e) => setSafetyRequirements(e.target.value)}
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="jobNotes">Job Notes</Label>
                  <Textarea
                    id="jobNotes"
                    placeholder="Additional job-specific notes..."
                    value={jobNotes}
                    onChange={(e) => setJobNotes(e.target.value)}
                    rows={2}
                  />
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!selectedStaffId || !purpose}>
              Issue Tool
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}