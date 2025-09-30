import { JobCard, JobCardCompact } from "@/components/cards/JobCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { JobCardData } from "@/types/inventory";
import { Calendar, Clock, MapPin, Plus, Search, User } from "lucide-react";
import { useMemo, useState } from "react";

interface JobCardsPageProps {
    jobCards: JobCardData[];
    onAddJobCard?: () => void;
}

export function JobCardsPage({ jobCards, onAddJobCard }: JobCardsPageProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [priorityFilter, setPriorityFilter] = useState<string>("all");
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

    const filteredJobCards = useMemo(() => {
        return jobCards.filter(job => {
            const matchesSearch =
                job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                job.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (job.projectCode && job.projectCode.toLowerCase().includes(searchQuery.toLowerCase())) ||
                job.assignedTo.toLowerCase().includes(searchQuery.toLowerCase()) ||
                job.location.toLowerCase().includes(searchQuery.toLowerCase());

            const matchesStatus = statusFilter === "all" || job.status === statusFilter;
            const matchesPriority = priorityFilter === "all" || job.priority === priorityFilter;

            return matchesSearch && matchesStatus && matchesPriority;
        });
    }, [jobCards, searchQuery, statusFilter, priorityFilter]);

    const statusCounts = useMemo(() => {
        return jobCards.reduce((acc, job) => {
            acc[job.status] = (acc[job.status] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
    }, [jobCards]);

    const priorityCounts = useMemo(() => {
        return jobCards.reduce((acc, job) => {
            acc[job.priority] = (acc[job.priority] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
    }, [jobCards]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold mb-2">Job Cards</h2>
                    <p className="text-muted-foreground">
                        Manage work assignments and track tool usage
                    </p>
                </div>
                {onAddJobCard && (
                    <Button onClick={onAddJobCard} className="gap-2">
                        <Plus className="w-4 h-4" />
                        Create Job Card
                    </Button>
                )}
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Jobs</CardTitle>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{jobCards.length}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">In Progress</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{statusCounts.in_progress || 0}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Completed</CardTitle>
                        <User className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{statusCounts.completed || 0}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">High Priority</CardTitle>
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {(priorityCounts.high || 0) + (priorityCounts.urgent || 0)}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Filters</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Search</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                                <Input
                                    placeholder="Search job cards..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Status</label>
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="planned">Planned</SelectItem>
                                    <SelectItem value="in_progress">In Progress</SelectItem>
                                    <SelectItem value="completed">Completed</SelectItem>
                                    <SelectItem value="on_hold">On Hold</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Priority</label>
                            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Priority</SelectItem>
                                    <SelectItem value="low">Low</SelectItem>
                                    <SelectItem value="medium">Medium</SelectItem>
                                    <SelectItem value="high">High</SelectItem>
                                    <SelectItem value="urgent">Urgent</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">View Mode</label>
                            <div className="flex gap-2">
                                <Button
                                    variant={viewMode === "grid" ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => setViewMode("grid")}
                                >
                                    Grid
                                </Button>
                                <Button
                                    variant={viewMode === "list" ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => setViewMode("list")}
                                >
                                    List
                                </Button>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Job Cards Display */}
            {filteredJobCards.length > 0 ? (
                <div className={
                    viewMode === "grid"
                        ? "grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                        : "space-y-4"
                }>
                    {filteredJobCards.map((job) => (
                        viewMode === "grid" ? (
                            <JobCard key={job.id} job={job} showFullDetails={true} />
                        ) : (
                            <JobCardCompact key={job.id} job={job} />
                        )
                    ))}
                </div>
            ) : (
                <Card>
                    <CardContent className="text-center py-8">
                        <div className="text-muted-foreground">
                            {searchQuery || statusFilter !== "all" || priorityFilter !== "all"
                                ? "No job cards match your filters."
                                : "No job cards created yet."}
                        </div>
                        {onAddJobCard && !searchQuery && statusFilter === "all" && priorityFilter === "all" && (
                            <Button onClick={onAddJobCard} className="mt-4">
                                Create Your First Job Card
                            </Button>
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

