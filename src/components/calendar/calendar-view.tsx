"use client";

import { useState } from "react";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  parseISO,
} from "date-fns";
import { vi } from "date-fns/locale";
import { CalendarEvent } from "@/app/(dashboard)/calendar/actions";
import { EventModal } from "./event-modal";
import { cn } from "@/lib/utils";

interface CalendarViewProps {
  initialEvents: CalendarEvent[];
}

export function CalendarView({ initialEvents }: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>(initialEvents);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const goToToday = () => setCurrentMonth(new Date());

  const onDateClick = (day: Date) => {
    setSelectedDate(day);
    setSelectedEvent(null);
    setIsModalOpen(true);
  };

  const onEventClick = (event: CalendarEvent, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedEvent(event);
    setSelectedDate(new Date(event.start_time));
    setIsModalOpen(true);
  };

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 }); // Monday start
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const weekDays = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-border-cream overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border-cream bg-ivory">
        <div className="flex items-center gap-4">
          <h2 className="text-[20px] font-headline font-semibold text-near-black capitalize">
            {format(currentMonth, "MMMM yyyy", { locale: vi })}
          </h2>
          <div className="flex bg-white rounded-xl border border-border-cream overflow-hidden">
            <button
              onClick={prevMonth}
              className="px-3 py-1.5 hover:bg-warm-sand transition-colors text-olive-gray flex items-center justify-center"
            >
              <span className="material-symbols-outlined !text-[20px]">chevron_left</span>
            </button>
            <button
              onClick={goToToday}
              className="px-4 py-1.5 text-[14px] font-medium border-x border-border-cream hover:bg-warm-sand transition-colors text-near-black"
            >
              Hôm nay
            </button>
            <button
              onClick={nextMonth}
              className="px-3 py-1.5 hover:bg-warm-sand transition-colors text-olive-gray flex items-center justify-center"
            >
              <span className="material-symbols-outlined !text-[20px]">chevron_right</span>
            </button>
          </div>
        </div>
        <button
          onClick={() => onDateClick(new Date())}
          className="flex items-center gap-2 bg-terracotta text-white px-4 py-2 rounded-xl hover:bg-terracotta/90 transition-colors text-[14px] font-medium"
        >
          <span className="material-symbols-outlined !text-[18px]">add</span>
          Tạo sự kiện
        </button>
      </div>

      {/* Grid */}
      <div className="flex-1 flex flex-col min-h-0 overflow-auto">
        <div className="grid grid-cols-7 border-b border-border-cream bg-warm-sand/30">
          {weekDays.map((day) => (
            <div key={day} className="py-3 text-center text-[12px] font-semibold text-olive-gray uppercase tracking-wider">
              {day}
            </div>
          ))}
        </div>
        
        <div className="flex-1 grid grid-cols-7 auto-rows-fr">
          {days.map((day, i) => {
            const dayEvents = events.filter((e) => isSameDay(parseISO(e.start_time), day));
            return (
              <div
                key={day.toISOString()}
                onClick={() => onDateClick(day)}
                className={cn(
                  "min-h-[120px] p-2 border-b border-r border-border-cream/50 transition-colors hover:bg-warm-sand/30 cursor-pointer",
                  !isSameMonth(day, monthStart) && "bg-gray-50/50 text-gray-400",
                  i % 7 === 6 && "border-r-0"
                )}
              >
                <div className="flex justify-between items-start mb-1">
                  <span
                    className={cn(
                      "inline-flex items-center justify-center w-7 h-7 text-[14px] rounded-full",
                      isToday(day)
                        ? "bg-terracotta text-white font-medium shadow-sm"
                        : "text-near-black"
                    )}
                  >
                    {format(day, "d")}
                  </span>
                </div>
                <div className="flex flex-col gap-1 overflow-y-auto max-h-[80px] no-scrollbar">
                  {dayEvents.map((event) => (
                    <div
                      key={event.id}
                      onClick={(e) => onEventClick(event, e)}
                      className={cn(
                        "px-2 py-1 rounded-[6px] text-[12px] font-medium truncate",
                        event.color === "red" ? "bg-red-100 text-red-700" :
                        event.color === "green" ? "bg-green-100 text-green-700" :
                        event.color === "yellow" ? "bg-yellow-100 text-yellow-700" :
                        "bg-blue-100 text-blue-700"
                      )}
                    >
                      {format(parseISO(event.start_time), "HH:mm")} - {event.title}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <EventModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        selectedDate={selectedDate}
        event={selectedEvent}
      />
    </div>
  );
}
