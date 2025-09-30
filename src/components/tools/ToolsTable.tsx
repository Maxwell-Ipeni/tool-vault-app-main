import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/hooks/useAuth";
import { getDisplayToolId } from "@/lib/format";
import { Tool, ToolCategory, ToolStatus, UserRole } from "@/types/inventory";
import { MapPin, Package2, Users } from "lucide-react";
import { useState } from "react";

interface ToolsTableProps {
  tools: Tool[];
  onBorrowTool?: (tool: Tool) => void;
  onViewDetails?: (tool: Tool) => void;
}

export function ToolsTable({ tools, onBorrowTool, onViewDetails }: ToolsTableProps) {
  const { role } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredTools = tools.filter((tool) => {
    const matchesSearch = tool.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tool.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tool.location.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = categoryFilter === "all" || tool.category === categoryFilter;
    const matchesStatus = statusFilter === "all" || tool.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getStatusBadgeVariant = (status: ToolStatus) => {
    switch (status) {
      case ToolStatus.AVAILABLE:
        return "secondary";
      case ToolStatus.IN_USE:
        return "default";
      case ToolStatus.MAINTENANCE:
        return "outline";
      case ToolStatus.OUT_OF_ORDER:
        return "destructive";
      default:
        return "secondary";
    }
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex gap-4 flex-wrap">
        <div className="flex-1 min-w-64">
          <Input
            placeholder="Search tools..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {Object.values(ToolCategory).map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {Object.values(ToolStatus).map((status) => (
              <SelectItem key={status} value={status}>
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30 hover:bg-muted/50 transition-colors">
              <TableHead>Tool</TableHead>
              <TableHead>Category & Type</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Availability</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last Updated</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredTools.map((tool) => (
              <TableRow
                key={tool.id}
                className="hover:bg-accent/50 transition-colors duration-200 cursor-pointer group"
              >
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                      <Package2 className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <div className="font-medium group-hover:text-primary transition-colors">{tool.name}</div>
                      <div className="text-sm text-muted-foreground">ID: {getDisplayToolId(tool)}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <div className="font-medium">{tool.category}</div>
                    <div className="text-sm text-muted-foreground">
                      {tool.type} • {tool.subtype}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-muted-foreground" />
                    <span className="text-sm">{tool.location}</span>
                  </div>
                  {tool.locationType && (
                    <div className="text-xs text-muted-foreground mt-1">{tool.locationType}</div>
                  )}
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    <span className="font-medium">{tool.availableQuantity}</span>
                    <span className="text-muted-foreground">
                      /{tool.totalQuantity}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={getStatusBadgeVariant(tool.status)}>
                    {tool.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="text-xs text-muted-foreground">
                    {tool.lastUpdatedBy && (
                      <div>By: <span className="font-medium">{tool.lastUpdatedBy}</span></div>
                    )}
                    {tool.lastUpdatedAt && (
                      <div>At: {new Date(tool.lastUpdatedAt).toLocaleString()}</div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onViewDetails?.(tool)}
                      className="hover:scale-105 transition-transform duration-200"
                    >
                      Details
                    </Button>
                    {tool.status === ToolStatus.AVAILABLE && tool.availableQuantity > 0 && (role === UserRole.ADMIN || role === UserRole.STOREKEEPER) && (
                      <Button
                        size="sm"
                        onClick={() => onBorrowTool?.(tool)}
                        className="hover:scale-105 transition-transform duration-200 shadow-sm hover:shadow-md"
                      >
                        <Users className="w-3 h-3 mr-1" />
                        Borrow
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {filteredTools.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          No tools found matching your criteria.
        </div>
      )}
    </div>
  );
}