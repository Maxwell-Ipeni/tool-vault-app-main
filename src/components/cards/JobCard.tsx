import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { JobCardData } from "@/types/inventory";
import { format } from "date-fns";
import { Calendar, Clock, FileText, MapPin, User, Wrench } from "lucide-react";

interface JobCardProps {
    job: JobCardData;
    showFullDetails?: boolean;
    className?: string;
}

const priorityColors = {
    low: "bg-green-100 text-green-800 border-green-200",
    medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
    high: "bg-orange-100 text-orange-800 border-orange-200",
    urgent: "bg-red-100 text-red-800 border-red-200"
};

const statusColors = {
    planned: "bg-blue-100 text-blue-800 border-blue-200",
    in_progress: "bg-purple-100 text-purple-800 border-purple-200",
    completed: "bg-green-100 text-green-800 border-green-200",
    on_hold: "bg-gray-100 text-gray-800 border-gray-200"
};

export function JobCard({ job, showFullDetails = false, className = "" }: JobCardProps) {
    return (
        <Card className={`${className} hover:shadow-md transition-shadow`}>
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                    <div className="space-y-1">
                        <CardTitle className="text-lg">{job.title}</CardTitle>
                        {job.projectCode && (
                            <p className="text-sm text-muted-foreground font-mono">
                                Project: {job.projectCode}
                            </p>
                        )}
                    </div>
                    <div className="flex gap-2">
                        <Badge
                            variant="outline"
                            className={priorityColors[job.priority]}
                        >
                            {job.priority.toUpperCase()}
                        </Badge>
                        <Badge
                            variant="outline"
                            className={statusColors[job.status]}
                        >
                            {job.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-4">
                {/* Description */}
                <p className="text-sm text-muted-foreground">
                    {job.description}
                </p>

                {/* Key Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">Duration:</span>
                        <span>{job.estimatedDuration}</span>
                    </div>

                    <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">Location:</span>
                        <span>{job.location}</span>
                    </div>

                    <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">Assigned to:</span>
                        <span>{job.assignedTo}</span>
                    </div>

                    <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">Created:</span>
                        <span>{format(job.createdAt, 'MMM dd, yyyy')}</span>
                    </div>
                </div>

                {/* Tools Required */}
                {job.toolsRequired.length > 0 && (
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <Wrench className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm font-medium">Tools Required:</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                            {job.toolsRequired.map((tool, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                    {tool}
                                </Badge>
                            ))}
                        </div>
                    </div>
                )}

                {/* Safety Requirements */}
                {job.safetyRequirements && job.safetyRequirements.length > 0 && (
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <FileText className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm font-medium">Safety Requirements:</span>
                        </div>
                        <ul className="text-xs text-muted-foreground space-y-1">
                            {job.safetyRequirements.map((requirement, index) => (
                                <li key={index} className="flex items-start gap-1">
                                    <span className="text-red-500">•</span>
                                    <span>{requirement}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Notes */}
                {job.notes && showFullDetails && (
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <FileText className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm font-medium">Notes:</span>
                        </div>
                        <p className="text-xs text-muted-foreground bg-accent/50 p-2 rounded">
                            {job.notes}
                        </p>
                    </div>
                )}

                {/* Last Updated */}
                {showFullDetails && (
                    <div className="text-xs text-muted-foreground pt-2 border-t">
                        Last updated: {format(job.updatedAt, 'MMM dd, yyyy HH:mm')}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

// Compact version for lists
export function JobCardCompact({ job, className = "" }: { job: JobCardData; className?: string }) {
    return (
        <div className={`p-3 border rounded-lg hover:bg-accent/50 transition-colors ${className}`}>
            <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-sm">{job.title}</h4>
                <div className="flex gap-1">
                    <Badge
                        variant="outline"
                        className={`text-xs ${priorityColors[job.priority]}`}
                    >
                        {job.priority}
                    </Badge>
                    <Badge
                        variant="outline"
                        className={`text-xs ${statusColors[job.status]}`}
                    >
                        {job.status.replace('_', ' ')}
                    </Badge>
                </div>
            </div>

            <div className="text-xs text-muted-foreground space-y-1">
                <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{job.estimatedDuration}</span>
                    <span>•</span>
                    <MapPin className="w-3 h-3" />
                    <span>{job.location}</span>
                </div>
                <p className="line-clamp-2">{job.description}</p>
            </div>
        </div>
    );
}
