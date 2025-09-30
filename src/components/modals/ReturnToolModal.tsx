import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loan, Staff, Tool, ToolStatus } from "@/types/inventory";
import { format, formatDistanceToNow } from "date-fns";
import { Clock, Package2, User } from "lucide-react";
import { useState } from "react";

interface ReturnToolModalProps {
  isOpen: boolean;
  onClose: () => void;
  loan: Loan | null;
  tool: Tool | null;
  staff: Staff | null;
  onReturn: (data: {
    loanId: string;
    toolCondition: ToolStatus;
    returnNotes?: string;
    returnBorrowerConfirmation?: boolean;
    returnStorekeeperConfirmation?: boolean;
    damagePhotoUrl?: string;
  }) => void;
}

export function ReturnToolModal({
  isOpen,
  onClose,
  loan,
  tool,
  staff,
  onReturn,
}: ReturnToolModalProps) {
  const [toolCondition, setToolCondition] = useState<ToolStatus>(ToolStatus.AVAILABLE);
  const [returnNotes, setReturnNotes] = useState("");
  const [borrowerConfirm, setBorrowerConfirm] = useState(false);
  const [storekeeperConfirm, setStorekeeperConfirm] = useState(false);
  const [damagePhotoUrl, setDamagePhotoUrl] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loan) return;

    onReturn({
      loanId: loan.id,
      toolCondition,
      returnNotes,
      returnBorrowerConfirmation: borrowerConfirm,
      returnStorekeeperConfirmation: storekeeperConfirm,
      damagePhotoUrl: damagePhotoUrl || undefined,
    });

    // Reset form
    setToolCondition(ToolStatus.AVAILABLE);
    setReturnNotes("");
    setBorrowerConfirm(false);
    setStorekeeperConfirm(false);
    setDamagePhotoUrl("");
    onClose();
  };

  if (!loan || !tool || !staff) return null;

  const isOverdue = new Date() > loan.expectedReturnDate;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package2 className="w-5 h-5" />
            Return Tool
          </DialogTitle>
          <DialogDescription>
            Process the return of "{tool.name}"
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-accent/50 p-4 rounded-lg space-y-3">
            <div>
              <h4 className="font-medium mb-2">Loan Details</h4>
              <div className="text-sm space-y-1">
                <div className="flex items-center gap-2">
                  <Package2 className="w-4 h-4" />
                  <span><strong>Tool:</strong> {tool.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  <span><strong>Borrower:</strong> {staff.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span><strong>Borrowed:</strong> {format(loan.borrowedAt, "MMM dd, yyyy")}</span>
                </div>
                <div><strong>Purpose:</strong> {loan.purpose}</div>
                <div><strong>Quantity:</strong> {loan.quantity}</div>
              </div>
            </div>

            {isOverdue && (
              <div className="bg-destructive/10 border border-destructive/20 rounded p-3">
                <div className="text-destructive text-sm font-medium">
                  ⚠️ This tool is overdue
                </div>
                <div className="text-destructive text-xs">
                  Expected return: {format(loan.expectedReturnDate, "MMM dd, yyyy")}
                  ({formatDistanceToNow(loan.expectedReturnDate)} ago)
                </div>
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="condition">Tool Condition</Label>
            <Select value={toolCondition} onValueChange={(value) => setToolCondition(value as ToolStatus)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ToolStatus.AVAILABLE}>
                  Good Condition - Available for use
                </SelectItem>
                <SelectItem value={ToolStatus.MAINTENANCE}>
                  Needs Maintenance - Requires service
                </SelectItem>
                <SelectItem value={ToolStatus.OUT_OF_ORDER}>
                  Damaged - Out of order
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="returnNotes">Return Notes (Optional)</Label>
            <Textarea
              id="returnNotes"
              placeholder="Any issues, damage, or notes about the tool condition..."
              value={returnNotes}
              onChange={(e) => setReturnNotes(e.target.value)}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <input id="borrowerConfirm" type="checkbox" className="rounded" checked={borrowerConfirm} onChange={(e) => setBorrowerConfirm(e.target.checked)} />
              <Label htmlFor="borrowerConfirm">Borrower return confirmation</Label>
            </div>
            <div className="flex items-center gap-2">
              <input id="storekeeperConfirm" type="checkbox" className="rounded" checked={storekeeperConfirm} onChange={(e) => setStorekeeperConfirm(e.target.checked)} />
              <Label htmlFor="storekeeperConfirm">Storekeeper return confirmation</Label>
            </div>
          </div>

          <div>
            <Label htmlFor="damagePhoto">Damage Photo (optional)</Label>
            <Input
              id="damagePhoto"
              type="url"
              placeholder="Paste image URL of damage or upload path"
              value={damagePhotoUrl}
              onChange={(e) => setDamagePhotoUrl(e.target.value)}
            />
            <div className="text-xs text-muted-foreground mt-1">If damaged, attach photo evidence.</div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              Process Return
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}