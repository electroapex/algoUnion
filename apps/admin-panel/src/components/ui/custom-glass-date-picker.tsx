import React, { useState, useEffect } from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CustomGlassCalendar } from "@/components/ui/custom-glass-calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface CustomGlassDatePickerProps {
  date: string; // YYYY-MM-DD
  onDateChange: (val: string) => void;
  className?: string;
}

export function CustomGlassDatePicker({ date, onDateChange, className }: CustomGlassDatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  
  const [internalDate, setInternalDate] = useState<Date | undefined>(date ? new Date(date) : undefined);

  useEffect(() => {
    if (isOpen) {
      setInternalDate(date ? new Date(date) : new Date());
    }
  }, [isOpen, date]);

  const applyDate = () => {
    if (internalDate) {
      onDateChange(format(internalDate, "yyyy-MM-dd"));
    }
    setIsOpen(false);
  };

  let displayLabel = "Select Date";
  if (date) {
    displayLabel = format(new Date(date), "MMM d, yyyy");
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
          <Button className="w-full rounded-xl" size="default" onClick={applyDate} disabled={!internalDate}>
            Apply Date
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
