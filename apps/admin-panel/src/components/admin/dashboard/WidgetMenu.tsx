import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Download, Maximize2, RefreshCw, FileText, Image as ImageIcon } from "lucide-react";
import html2canvas from "html2canvas";
import Papa from "papaparse";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

interface WidgetMenuProps {
  title: string;
  data?: any[]; // Data to export to CSV
  containerId?: string; // ID of the HTML element to export as image
}

export function WidgetMenu({ title, data, containerId }: WidgetMenuProps) {
  const queryClient = useQueryClient();

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
    toast.success("Widget data refreshed");
  };

  const handleExportCSV = () => {
    if (!data || data.length === 0) {
      toast.error("No data available to export");
      return;
    }
    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${title.toLowerCase().replace(/\s+/g, "_")}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Exported CSV successfully");
  };

  const handleDownloadImage = async () => {
    if (!containerId) {
      toast.error("Image export not supported for this widget");
      return;
    }
    const element = document.getElementById(containerId);
    if (!element) {
      toast.error("Could not locate widget container");
      return;
    }
    try {
      const canvas = await html2canvas(element, { scale: 2, backgroundColor: null });
      const imgData = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = imgData;
      link.download = `${title.toLowerCase().replace(/\s+/g, "_")}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Image downloaded successfully");
    } catch (e) {
      toast.error("Failed to generate image");
    }
  };

  const handleFullScreen = () => {
    if (!containerId) return;
    const element = document.getElementById(containerId);
    if (element?.requestFullscreen) {
      element.requestFullscreen();
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 rounded-xl">
        <DropdownMenuLabel className="text-xs text-muted-foreground font-normal">Widget Options</DropdownMenuLabel>
        <DropdownMenuItem onClick={handleRefresh} className="cursor-pointer gap-2">
          <RefreshCw className="h-4 w-4 text-muted-foreground" />
          Refresh
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleExportCSV} disabled={!data} className="cursor-pointer gap-2">
          <FileText className="h-4 w-4 text-muted-foreground" />
          Export CSV
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleDownloadImage} disabled={!containerId} className="cursor-pointer gap-2">
          <ImageIcon className="h-4 w-4 text-muted-foreground" />
          Save as Image
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleFullScreen} disabled={!containerId} className="cursor-pointer gap-2">
          <Maximize2 className="h-4 w-4 text-muted-foreground" />
          Full Screen
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
