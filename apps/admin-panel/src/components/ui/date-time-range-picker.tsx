"use client";

import * as React from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Clock } from "lucide-react";
import { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CustomGlassCalendar } from "@/components/ui/custom-glass-calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface DateTimeRangePickerProps {
  className?: string;
  date: DateRange | undefined;
  setDate: (date: DateRange | undefined) => void;
}

export function DateTimeRangePicker({
  className,
  date,
  setDate,
}: DateTimeRangePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  
  const getInitialHour12 = (d: Date | undefined) => {
    if (!d) return "12";
    let h = parseInt(format(d, "HH"), 10);
    if (h === 0) h = 12;
    else if (h > 12) h -= 12;
    return h.toString().padStart(2, "0");
  };

  const getInitialAmPm = (d: Date | undefined) => {
    if (!d) return "AM";
    const h = parseInt(format(d, "HH"), 10);
    return h >= 12 ? "PM" : "AM";
  };

  const [startHour, setStartHour] = React.useState(getInitialHour12(date?.from));
  const [startMinute, setStartMinute] = React.useState(date?.from ? format(date.from, "mm") : "00");
  const [startAmpm, setStartAmpm] = React.useState<"AM" | "PM">(getInitialAmPm(date?.from));

  const [endHour, setEndHour] = React.useState(getInitialHour12(date?.to));
  const [endMinute, setEndMinute] = React.useState(date?.to ? format(date.to, "mm") : "59");
  const [endAmpm, setEndAmpm] = React.useState<"AM" | "PM">(getInitialAmPm(date?.to));

  React.useEffect(() => {
    if (date?.from) {
      setStartHour(getInitialHour12(date.from));
      setStartMinute(format(date.from, "mm"));
      setStartAmpm(getInitialAmPm(date.from));
    }
    if (date?.to) {
      setEndHour(getInitialHour12(date.to));
      setEndMinute(format(date.to, "mm"));
      setEndAmpm(getInitialAmPm(date.to));
    }
  }, [date]);

  const handleTimeChange = (type: 'start' | 'end', field: 'hour' | 'minute', value: string) => {
    // Validate number
    if (value !== "" && !/^\d+$/.test(value)) return;
    
    let numVal = parseInt(value || "0");
    if (field === 'hour' && numVal > 12) numVal = 12;
    if (field === 'minute' && numVal > 59) numVal = 59;
    
    const padded = numVal.toString().padStart(2, "0");
    
    if (type === 'start') {
      if (field === 'hour') setStartHour(padded);
      else setStartMinute(padded);
    } else {
      if (field === 'hour') setEndHour(padded);
      else setEndMinute(padded);
    }
  };

  const applyDateTime = () => {
    if (!date?.from) return;
    
    let sH = parseInt(startHour, 10);
    if (startAmpm === "PM" && sH < 12) sH += 12;
    if (startAmpm === "AM" && sH === 12) sH = 0;

    const newFrom = new Date(date.from);
    newFrom.setHours(sH);
    newFrom.setMinutes(parseInt(startMinute, 10));
    
    let newTo = date.to ? new Date(date.to) : undefined;
    if (newTo) {
      let eH = parseInt(endHour, 10);
      if (endAmpm === "PM" && eH < 12) eH += 12;
      if (endAmpm === "AM" && eH === 12) eH = 0;

      newTo.setHours(eH);
      newTo.setMinutes(parseInt(endMinute, 10));
    }
    
    setDate({ from: newFrom, to: newTo });
    setIsOpen(false);
  };

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={"outline"}
            className={cn(
              "w-[300px] justify-start text-left font-normal",
              !date && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, "LLL dd, yyyy h:mm a")} -{" "}
                  {format(date.to, "LLL dd, yyyy h:mm a")}
                </>
              ) : (
                format(date.from, "LLL dd, yyyy h:mm a")
              )
            ) : (
              <span>Pick a date and time</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 rounded-3xl border border-border/40 shadow-lg bg-background/95 backdrop-blur-md overflow-hidden" align="start">
          <CustomGlassCalendar
            date={date}
            onDateChange={setDate}
          />
          <div className="p-4 border-t border-border/40 bg-muted/10">
            <div className="flex items-center gap-4 text-sm mb-4">
              <div className="space-y-1">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">Start Time</Label>
                <div className="flex items-center gap-1.5 bg-background/50 rounded-lg p-1 border border-border/40">
                  <Clock className="w-3.5 h-3.5 text-muted-foreground ml-1" />
                  <Input 
                    className="w-10 h-7 px-1 text-center bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0 text-sm font-medium" 
                    value={startHour} 
                    onChange={(e) => handleTimeChange('start', 'hour', e.target.value)} 
                  />
                  <span className="text-muted-foreground font-bold">:</span>
                  <Input 
                    className="w-10 h-7 px-1 text-center bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0 text-sm font-medium" 
                    value={startMinute} 
                    onChange={(e) => handleTimeChange('start', 'minute', e.target.value)} 
                  />
                </div>
                <div className="flex bg-background/50 rounded-lg p-1 border border-border/40 mt-2 justify-center">
                  <button
                    className={cn("px-2 py-1 text-xs font-semibold rounded-md transition-colors", startAmpm === "AM" ? "bg-brand text-white shadow-sm" : "text-muted-foreground hover:bg-muted")}
                    onClick={() => setStartAmpm("AM")}
                  >
                    AM
                  </button>
                  <button
                    className={cn("px-2 py-1 text-xs font-semibold rounded-md transition-colors", startAmpm === "PM" ? "bg-brand text-white shadow-sm" : "text-muted-foreground hover:bg-muted")}
                    onClick={() => setStartAmpm("PM")}
                  >
                    PM
                  </button>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">End Time</Label>
                <div className="flex items-center gap-1.5 bg-background/50 rounded-lg p-1 border border-border/40">
                  <Clock className="w-3.5 h-3.5 text-muted-foreground ml-1" />
                  <Input 
                    className="w-10 h-7 px-1 text-center bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0 text-sm font-medium" 
                    value={endHour} 
                    onChange={(e) => handleTimeChange('end', 'hour', e.target.value)} 
                  />
                  <span className="text-muted-foreground font-bold">:</span>
                  <Input 
                    className="w-10 h-7 px-1 text-center bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0 text-sm font-medium" 
                    value={endMinute} 
                    onChange={(e) => handleTimeChange('end', 'minute', e.target.value)} 
                  />
                </div>
                <div className="flex bg-background/50 rounded-lg p-1 border border-border/40 mt-2 justify-center">
                  <button
                    className={cn("px-2 py-1 text-xs font-semibold rounded-md transition-colors", endAmpm === "AM" ? "bg-brand text-white shadow-sm" : "text-muted-foreground hover:bg-muted")}
                    onClick={() => setEndAmpm("AM")}
                  >
                    AM
                  </button>
                  <button
                    className={cn("px-2 py-1 text-xs font-semibold rounded-md transition-colors", endAmpm === "PM" ? "bg-brand text-white shadow-sm" : "text-muted-foreground hover:bg-muted")}
                    onClick={() => setEndAmpm("PM")}
                  >
                    PM
                  </button>
                </div>
              </div>
            </div>
            <Button className="w-full mt-4 rounded-xl" size="default" onClick={applyDateTime} disabled={!date?.from}>
              Apply Date & Time
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
