"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, isSameMonth, addMonths, subMonths, setMonth, setYear } from "date-fns";
import { cn } from "@/lib/utils";
import { DateRange } from "react-day-picker";

interface CustomGlassCalendarProps {
  mode?: "single" | "range";
  date: DateRange | Date | undefined;
  onDateChange: (date: any) => void;
  className?: string;
}

export function CustomGlassCalendar({ mode = "range", date, onDateChange, className }: CustomGlassCalendarProps) {
  const [currentMonth, setCurrentMonth] = React.useState<Date>(
    mode === "single" ? ((date as Date) || new Date()) : ((date as DateRange)?.from || new Date())
  );
  
  const [showMonthDropdown, setShowMonthDropdown] = React.useState(false);
  const [showYearDropdown, setShowYearDropdown] = React.useState(false);

  // Close dropdowns on outside click (simplified via overlay or onBlur later, handling inline for now)
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowMonthDropdown(false);
        setShowYearDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handlePreviousMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  const handleMonthSelect = (monthIndex: number) => {
    setCurrentMonth(setMonth(currentMonth, monthIndex));
    setShowMonthDropdown(false);
  };

  const handleYearSelect = (year: number) => {
    setCurrentMonth(setYear(currentMonth, year));
    setShowYearDropdown(false);
  };

  const handleDayClick = (day: Date) => {
    if (mode === "single") {
      onDateChange(day);
      return;
    }
    
    const range = date as DateRange | undefined;
    if (!range?.from) {
      onDateChange({ from: day, to: undefined });
    } else if (range.from && !range.to) {
      if (day < range.from) {
        onDateChange({ from: day, to: range.from });
      } else {
        onDateChange({ from: range.from, to: day });
      }
    } else {
      onDateChange({ from: day, to: undefined });
    }
  };

  const renderGrid = () => {
    const start = startOfWeek(startOfMonth(currentMonth));
    const end = endOfWeek(endOfMonth(currentMonth));
    const days = eachDayOfInterval({ start, end });

    return days.map((day, idx) => {
      const isCurrentMonth = isSameMonth(day, currentMonth);
      const isToday = isSameDay(day, new Date());
      
      let isSelectedStart = false;
      let isSelectedEnd = false;
      let isWithinRange = false;
      let isSelected = false;

      if (mode === "single") {
        isSelected = !!date && isSameDay(day, date as Date);
      } else {
        const range = date as DateRange | undefined;
        isSelectedStart = !!range?.from && isSameDay(day, range.from);
        isSelectedEnd = !!range?.to && isSameDay(day, range.to);
        isWithinRange = !!range?.from && !!range?.to && day > range.from && day < range.to;
        isSelected = isSelectedStart || isSelectedEnd;
      }

      if (!isCurrentMonth) {
        return (
          <div key={idx} className="p-2 text-muted-foreground/30 select-none text-xs">
            {format(day, "d")}
          </div>
        );
      }

      return (
        <button
          key={idx}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleDayClick(day);
          }}
          className={cn(
            "p-2 rounded-xl text-xs font-medium focus:outline-none cursor-pointer transition-colors",
            isToday && !isSelected && "border border-brand/40",
            isSelected && "bg-brand text-white hover:bg-brand/90",
            isWithinRange && "bg-brand/20 text-brand rounded-none",
            !isSelected && !isWithinRange && "hover:bg-brand/15 hover:text-brand"
          )}
        >
          {format(day, "d")}
        </button>
      );
    });
  };

  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => currentYear - i);

  return (
    <div className={cn("p-4 w-72 mx-auto sm:w-80 select-none", className)} ref={dropdownRef}>
      {/* Header Controls */}
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={handlePreviousMonth}
          className="p-1.5 hover:bg-brand/10 hover:text-brand rounded-lg focus:outline-none transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        
        <div className="flex gap-4 relative">
          {/* Month Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowMonthDropdown(!showMonthDropdown);
                setShowYearDropdown(false);
              }}
              className="text-sm font-bold hover:text-brand focus:outline-none flex items-center gap-1 cursor-pointer transition-colors"
            >
              <span>{format(currentMonth, "MMMM")}</span>
              <ChevronDown className="w-3 h-3 text-muted-foreground" />
            </button>
            {showMonthDropdown && (
              <div className="absolute z-50 left-1/2 -translate-x-1/2 mt-2 w-32 rounded-2xl bg-background/80 backdrop-blur-md p-1.5 border border-border/40 shadow-lg max-h-48 overflow-y-auto">
                {months.map((m, i) => (
                  <button
                    key={m}
                    onClick={() => handleMonthSelect(i)}
                    className={cn(
                      "w-full text-left px-2.5 py-1.5 rounded-xl text-xs transition-colors hover:bg-brand/10 hover:text-brand focus:outline-none",
                      currentMonth.getMonth() === i && "bg-brand/10 text-brand font-semibold"
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Year Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowYearDropdown(!showYearDropdown);
                setShowMonthDropdown(false);
              }}
              className="text-sm font-bold hover:text-brand focus:outline-none flex items-center gap-1 cursor-pointer transition-colors"
            >
              <span>{format(currentMonth, "yyyy")}</span>
              <ChevronDown className="w-3 h-3 text-muted-foreground" />
            </button>
            {showYearDropdown && (
              <div className="absolute z-50 left-1/2 -translate-x-1/2 mt-2 w-24 rounded-2xl bg-background/80 backdrop-blur-md p-1.5 border border-border/40 shadow-lg max-h-48 overflow-y-auto">
                {years.map((y) => (
                  <button
                    key={y}
                    onClick={() => handleYearSelect(y)}
                    className={cn(
                      "w-full text-left px-2.5 py-1.5 rounded-xl text-xs transition-colors hover:bg-brand/10 hover:text-brand focus:outline-none",
                      currentMonth.getFullYear() === y && "bg-brand/10 text-brand font-semibold"
                    )}
                  >
                    {y}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleNextMonth}
          className="p-1.5 hover:bg-brand/10 hover:text-brand rounded-lg focus:outline-none transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Week Header */}
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-muted-foreground mb-2">
        <div>Su</div><div>Mo</div><div>Tu</div><div>We</div><div>Th</div><div>Fr</div><div>Sa</div>
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {renderGrid()}
      </div>
    </div>
  );
}
