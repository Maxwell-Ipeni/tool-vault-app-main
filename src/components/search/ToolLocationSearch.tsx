import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Loan, LoanStatus, Staff, Tool } from "@/types/inventory";
import { format, formatDistanceToNow } from "date-fns";
import { Calendar, Clock, MapPin, Package2, User } from "lucide-react";
import { useMemo, useState } from "react";

interface ToolLocationSearchProps {
  tools: Tool[];
  staff: Staff[];
  loans: Loan[];
}

export function ToolLocationSearch({ tools, staff, loans }: ToolLocationSearchProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];

    const query = searchQuery.toLowerCase();
    const results: Array<{
      tool: Tool;
      location: string;
      currentHolder?: Staff;
      currentLoan?: Loan;
      isAvailable: boolean;
    }> = [];

    tools.forEach(tool => {
      if (tool.name.toLowerCase().includes(query) ||
        tool.category.toLowerCase().includes(query) ||
        tool.type.toLowerCase().includes(query) ||
        tool.serialNumber?.toLowerCase().includes(query)) {

        // Find current active loan for this tool
        const activeLoan = loans.find(loan =>
          loan.toolId === tool.id && loan.status === LoanStatus.ACTIVE
        );

        const currentHolder = activeLoan ?
          staff.find(s => s.id === activeLoan.staffId) : undefined;

        results.push({
          tool,
          location: activeLoan ? `With ${currentHolder?.name || 'Unknown Staff'}` : tool.location,
          currentHolder,
          currentLoan: activeLoan,
          isAvailable: !activeLoan && tool.availableQuantity > 0
        });
      }
    });

    return results;
  }, [searchQuery, tools, staff, loans]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Tool Location Search</h1>
        <p className="text-muted-foreground">
          Search for tools and see their current location and availability.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">Search Tools</CardTitle>
          <CardDescription>
            Enter tool name, category, type, or serial number to find its location.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="tool-search">Search</Label>
            <Input
              id="tool-search"
              placeholder="Search for tools..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {searchResults.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Search Results ({searchResults.length})</h2>

          {searchResults.map((result, index) => (
            <Card key={`${result.tool.id}-${index}`}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center gap-3">
                      <Package2 className="w-5 h-5 text-primary" />
                      <div>
                        <h3 className="font-medium text-lg">{result.tool.name}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>{result.tool.category}</span>
                          <span>•</span>
                          <span>{result.tool.type}</span>
                          {result.tool.serialNumber && (
                            <>
                              <span>•</span>
                              <span>SN: {result.tool.serialNumber}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm font-medium">Location:</span>
                        </div>
                        <p className="text-sm pl-6">{result.location}</p>

                        {result.currentHolder && (
                          <>
                            <div className="flex items-center gap-2 mt-3">
                              <User className="w-4 h-4 text-muted-foreground" />
                              <span className="text-sm font-medium">Current Holder:</span>
                            </div>
                            <div className="pl-6 space-y-1">
                              <p className="text-sm">{result.currentHolder.name}</p>
                              <p className="text-xs text-muted-foreground">{result.currentHolder.role}</p>
                              <p className="text-xs text-muted-foreground">{result.currentHolder.email}</p>
                            </div>
                          </>
                        )}
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Package2 className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm font-medium">Availability:</span>
                        </div>
                        <div className="pl-6 space-y-2">
                          <div className="flex items-center gap-2">
                            <Badge variant={result.isAvailable ? "default" : "secondary"}>
                              {result.isAvailable ? "Available" : "In Use"}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              {result.tool.availableQuantity} of {result.tool.totalQuantity} available
                            </span>
                          </div>

                          {result.currentLoan && (
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Calendar className="w-3 h-3 text-muted-foreground" />
                                <span className="text-xs text-muted-foreground">
                                  Borrowed: {format(result.currentLoan.borrowedAt, "MMM dd, yyyy")}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Clock className="w-3 h-3 text-muted-foreground" />
                                <span className="text-xs text-muted-foreground">
                                  Due: {format(result.currentLoan.expectedReturnDate, "MMM dd, yyyy")}
                                  {new Date() > result.currentLoan.expectedReturnDate && (
                                    <span className="text-destructive font-medium ml-1">
                                      ({formatDistanceToNow(result.currentLoan.expectedReturnDate)} overdue)
                                    </span>
                                  )}
                                </span>
                              </div>
                              <div className="text-xs text-muted-foreground">
                                Quantity borrowed: {result.currentLoan.quantity}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {searchQuery.trim() && searchResults.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-muted-foreground">
              <p>No tools found matching "{searchQuery}"</p>
              <p className="text-sm">Try searching with different keywords.</p>
            </div>
          </CardContent>
        </Card>
      )}

      {!searchQuery.trim() && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-muted-foreground">
              <p>Enter a search term to find tools and their locations</p>
              <p className="text-sm">Search by tool name, category, type, or serial number.</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}