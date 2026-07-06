import React, { useState, useEffect } from "react";
import { format, parse } from "date-fns";
import { Clock, Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CustomGlassCalendar } from "@/components/ui/custom-glass-calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface CustomGlassDateTimePickerProps {
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  onDateChange: (val: string) => void;
  onTimeChange: (val: string) => void;
  className?: string;
}

export function CustomGlassDateTimePicker({ date, time, onDateChange, onTimeChange, className }: CustomGlassDateTimePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  
  // Internal state for calendar & time inputs
  const [internalDate, setInternalDate] = useState<Date | undefined>(date ? new Date(date) : undefined);
  const [hour, setHour] = useState("10");
  const [minute, setMinute] = useState("00");
  const [ampm, setAmpm] = useState<"AM" | "PM">("AM");

  useEffect(() => {
    if (isOpen) {
      setInternalDate(date ? new Date(date) : new Date());
      if (time) {
        const timeStr = time.trim();
        const hasAmPm = timeStr.toLowerCase().includes("m");
        let h = parseInt(timeStr.split(":")[0] || "10", 10);
        let m = timeStr.split(":")[1]?.replace(/[^0-9]/g, "") || "00";
        let a: "AM" | "PM" = "AM";

        if (hasAmPm) {
          a = timeStr.toLowerCase().includes("pm") ? "PM" : "AM";
        } else {
          if (h >= 12) {
            a = "PM";
            if (h > 12) h -= 12;
          } else if (h === 0) {
            h = 12;
          }
        }
        setHour(h.toString().padStart(2, "0"));
        setMinute(m.padStart(2, "0"));
        setAmpm(a);
      }
    }
  }, [isOpen, date, time]);

  const handleTimeChange = (type: "hour" | "minute", value: string) => {
    const num = parseInt(value || "0", 10);
    if (type === "hour") {
      if (num >= 0 && num <= 12) setHour(value.padStart(2, "0"));
    } else {
      if (num >= 0 && num <= 59) setMinute(value.padStart(2, "0"));
    }
  };

  const applyDateTime = () => {
    if (internalDate) {
      onDateChange(format(internalDate, "yyyy-MM-dd"));
    }
    onTimeChange(`${hour}:${minute} ${ampm}`);
    setIsOpen(false);
  };

  let displayLabel = "Select Date & Time";
  if (date && time) {
    displayLabel = `${format(new Date(date), "MMM d, yyyy")} at ${time}`;
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal rounded-xl",
            !date && "text-muted-foreground",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {displayLabel}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0 rounded-3xl border border-border/40 shadow-lg bg-background/95 backdrop-blur-md overflow-hidden" align="start">
        <CustomGlassCalendar
          mode="single"
          date={internalDate}
          onDateChange={setInternalDate}
        />
        <div className="p-4 border-t border-border/40 bg-muted/10">
          <div className="flex items-center gap-4 text-sm mb-4 justify-center">
            <div className="space-y-1">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">Time</Label>
              <div className="flex items-center gap-1.5 bg-background/50 rounded-lg p-1 border border-border/40">
                <Clock className="w-3.5 h-3.5 text-muted-foreground ml-1" />
                <Input 
                  className="w-10 h-7 px-1 text-center bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0 text-sm font-medium" 
                  value={hour} 
                  onChange={(e) => handleTimeChange("hour", e.target.value)} 
                />
                <span className="text-muted-foreground font-bold">:</span>
                <Input 
                  className="w-10 h-7 px-1 text-center bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0 text-sm font-medium" 
                  value={minute} 
                  onChange={(e) => handleTimeChange("minute", e.target.value)} 
                />
              </div>
            </div>
            
            <div className="flex bg-background/50 rounded-lg p-1 border border-border/40 mt-5">
              <button
                className={cn("px-2 py-1 text-xs font-semibold rounded-md transition-colors", ampm === "AM" ? "bg-brand text-white shadow-sm" : "text-muted-foreground hover:bg-muted")}
                onClick={() => setAmpm("AM")}
              >
                AM
              </button>
              <button
                className={cn("px-2 py-1 text-xs font-semibold rounded-md transition-colors", ampm === "PM" ? "bg-brand text-white shadow-sm" : "text-muted-foreground hover:bg-muted")}
                onClick={() => setAmpm("PM")}
              >
                PM
              </button>
            </div>
          </div>
          <Button className="w-full rounded-xl" size="default" onClick={applyDateTime} disabled={!internalDate}>
            Apply Date & Time
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
