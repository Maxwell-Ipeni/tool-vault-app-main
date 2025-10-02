import { Tool, ToolCategory } from "@/types/inventory";

const categoryPrefixMap: Record<ToolCategory, string> = {
    [ToolCategory.HAND_TOOLS]: "MECH",
    [ToolCategory.POWER_TOOLS]: "MECH",
    [ToolCategory.MEASURING_INSTRUMENTS]: "MEAS",
    [ToolCategory.WELDING_TOOLS]: "WLD",
    [ToolCategory.FABRICATION_TOOLS]: "FAB",
    [ToolCategory.PRECISION_INSTRUMENTS]: "PREC",
    [ToolCategory.SAFETY_EQUIPMENT]: "SAFE",
};

export function getDisplayToolId(tool: Tool): string {
    const prefix = categoryPrefixMap[tool.category] || "TOOL";
    const digits = (tool.id.match(/(\d+)/)?.[1] || "001").padStart(3, "0");
    return `${prefix}-${digits}`;
}





