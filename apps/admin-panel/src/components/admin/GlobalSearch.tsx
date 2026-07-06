import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Search, Loader2, GraduationCap, FileText, CalendarClock, ChevronRight, Inbox } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { createAxiosGetRequest } from "@/utils/api_client";
import { useNavigate } from "@tanstack/react-router";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const getTypeIcon = (type: string) => {
  switch(type) {
    case 'student': return <GraduationCap className="h-4 w-4" />;
    case 'application': return <FileText className="h-4 w-4" />;
    case 'interview': return <CalendarClock className="h-4 w-4" />;
    default: return <Search className="h-4 w-4" />;
  }
};

export function NavbarSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  // Fetch all data once for offline searching
  const { data: allData, isFetching } = useQuery({
    queryKey: ["search-all"],
    queryFn: async () => {
      try {
        const res = await createAxiosGetRequest(`/search`, { q: "all" });
        return res.results || [];
      } catch (e) {
        return [];
      }
    },
    staleTime: 5 * 60 * 1000, // cache for 5 mins
  });

  // Client-side filtering
  const filteredData = query.trim() === "" ? [] : (allData || []).filter((item: any) => {
    const searchString = `${item.title} ${item.subtitle}`.toLowerCase();
    return searchString.includes(query.toLowerCase());
  }).slice(0, 8); // limit to 8 results for dropdown

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleSelect = (url: string, title?: string) => {
    setOpen(false);
    setQuery("");
    inputRef.current?.blur();
    
    const parts = url.split('/');
    const basePath = parts.slice(0, 3).join('/');
    const id = parts[3];
    if (id && title) {
      navigate({ to: basePath as any, search: { highlight: id, q: title } });
    } else {
      navigate({ to: basePath as any });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!filteredData || filteredData.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filteredData.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredData.length) % filteredData.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filteredData[selectedIndex]) {
        handleSelect(filteredData[selectedIndex].url, filteredData[selectedIndex].title);
      }
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div className="relative hidden max-w-md flex-1 md:flex items-center h-10 rounded-xl border border-border bg-muted/40 text-sm text-muted-foreground transition-colors group focus-within:bg-background focus-within:ring-1 focus-within:ring-primary/30">
          <Search className="h-4 w-4 ml-3 shrink-0" />
          <Input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => {
              if (query.trim() !== "") setOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search applications, students..."
            className="flex-1 border-0 shadow-none focus-visible:ring-0 bg-transparent h-full px-3"
          />
          <kbd className="hidden lg:inline-flex h-5 items-center gap-1 rounded border border-border bg-background px-1.5 font-mono text-[10px] font-medium text-muted-foreground mr-2 group-focus-within:opacity-0 transition-opacity">
            ⌘K
          </kbd>
        </div>
      </PopoverTrigger>
      <PopoverContent 
        className="w-[400px] p-0 rounded-xl border-border/40 shadow-2xl shadow-primary/5 bg-background/95 backdrop-blur-xl" 
        align="start" 
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <div className="max-h-[350px] overflow-y-auto p-2 flex flex-col gap-1">
          {isFetching && !allData ? (
            <div className="py-8 text-center flex flex-col items-center justify-center text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin mb-2 opacity-50" />
              <p className="text-xs">Loading search index...</p>
            </div>
          ) : query.trim() === "" ? (
             <div className="py-8 text-center flex flex-col items-center justify-center text-muted-foreground">
               <Search className="h-8 w-8 mb-3 opacity-20" />
               <p className="text-sm font-medium">Start typing to search</p>
             </div>
          ) : filteredData.length === 0 ? (
            <div className="py-8 text-center flex flex-col items-center justify-center text-muted-foreground">
              <Inbox className="h-8 w-8 mb-3 opacity-20" />
              <p className="text-sm font-medium">No results found for "{query}"</p>
            </div>
          ) : (
            filteredData.map((item: any, idx: number) => (
              <button
                key={`${item.type}-${item.id}`}
                onClick={() => handleSelect(item.url, item.title)}
                onMouseEnter={() => setSelectedIndex(idx)}
                className={`flex items-center w-full px-3 py-2 rounded-lg text-left transition-all duration-200 group ${
                  idx === selectedIndex 
                    ? "bg-primary/10 text-primary" 
                    : "hover:bg-accent text-foreground"
                }`}
              >
                <div className={`flex items-center justify-center h-8 w-8 rounded-full mr-3 transition-colors ${
                  idx === selectedIndex ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground group-hover:text-foreground"
                }`}>
                  {getTypeIcon(item.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <span className={`block font-medium text-sm truncate ${idx === selectedIndex ? "text-primary" : ""}`}>
                    {item.title}
                  </span>
                  <span className={`block text-[11px] truncate mt-0.5 ${idx === selectedIndex ? "text-primary/70" : "text-muted-foreground"}`}>
                    {item.subtitle}
                  </span>
                </div>
                <ChevronRight className={`h-3 w-3 shrink-0 transition-all ${idx === selectedIndex ? "opacity-100 translate-x-1" : "opacity-0 -translate-x-2"}`} />
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
