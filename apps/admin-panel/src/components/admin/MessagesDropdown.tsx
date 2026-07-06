import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { MessageSquare, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

export function MessagesDropdown() {
  const { data: messages, isLoading } = useQuery({
    queryKey: ["messages"],
    queryFn: async () => {
      const res = await axios.get("/admin/api/messages");
      return res.data;
    },
    refetchInterval: 60000,
  });

  const unreadCount = messages?.filter((m: any) => !m.is_read)?.length || 0;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="relative grid h-10 w-10 place-items-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
          <MessageSquare className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-primary" />
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 rounded-2xl p-0">
        <div className="flex items-center justify-between p-4 border-b border-border/60">
          <h4 className="font-medium text-sm">Messages</h4>
        </div>
        <ScrollArea className="max-h-[300px]">
          {isLoading ? (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : !messages || messages.length === 0 ? (
            <div className="text-sm text-muted-foreground py-8 text-center">No new messages</div>
          ) : (
            <div className="flex flex-col">
              {messages.map((m: any) => (
                <div key={m.id} className={cn("p-4 border-b border-border/60 text-sm", !m.is_read && "bg-muted/30")}>
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-medium truncate max-w-[180px]">{m.title || "System"}</span>
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(m.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-muted-foreground text-xs line-clamp-2">{m.content}</p>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
