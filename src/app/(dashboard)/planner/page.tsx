"use client";

import { useState, useEffect } from "react";
import { getCalendarEvents } from "@/actions/planner";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import { formatDate, formatDateTime } from "@/lib/utils";

interface CalendarEventData {
  id: string;
  title: string;
  description: string | null;
  type: string;
  startTime: string;
  endTime: string | null;
  isAllDay: boolean;
  course: { title: string; code: string } | null;
}

const typeColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  CLASS: "default",
  TEST: "destructive",
  ASSIGNMENT: "secondary",
  HOLIDAY: "outline",
  CUSTOM: "secondary",
};

export default function PlannerPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEventData[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const month = currentDate.getMonth() + 1;
  const year = currentDate.getFullYear();

  useEffect(() => {
    getCalendarEvents(month, year).then((e) => setEvents(e as unknown as CalendarEventData[]));
  }, [month, year]);

  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const eventsForDay = (day: number) =>
    events.filter((e) => {
      const d = new Date(e.startTime);
      return d.getDate() === day && d.getMonth() + 1 === month && d.getFullYear() === year;
    });

  const selectedEvents = selectedDate
    ? eventsForDay(selectedDate.getDate())
    : [];

  return (
    <div className="space-y-6">
      <PageHeader title="Course Planner" description="View your schedule and events" />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>
                  {currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                </CardTitle>
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentDate(new Date(year, month - 2, 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentDate(new Date(year, month, 1))}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-1 text-center">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                  <div key={d} className="text-xs font-medium text-muted-foreground py-2">{d}</div>
                ))}
                {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                  <div key={`empty-${i}`} />
                ))}
                {days.map((day) => {
                  const dayEvents = eventsForDay(day);
                  const isSelected = selectedDate?.getDate() === day;
                  const isToday = new Date().getDate() === day && new Date().getMonth() + 1 === month;
                  return (
                    <button
                      key={day}
                      onClick={() => setSelectedDate(new Date(year, month - 1, day))}
                      className={`p-2 rounded-md text-sm hover:bg-accent transition-colors relative ${
                        isSelected ? "bg-primary text-primary-foreground" : isToday ? "bg-accent" : ""
                      }`}
                    >
                      {day}
                      {dayEvents.length > 0 && (
                        <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-primary" />
                      )}
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Calendar className="h-4 w-4" />
                {selectedDate ? formatDate(selectedDate) : "Select a date"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedEvents.length === 0 ? (
                <p className="text-sm text-muted-foreground">No events for this date.</p>
              ) : (
                <div className="space-y-3">
                  {selectedEvents.map((event) => (
                    <div key={event.id} className="rounded-md border p-3">
                      <div className="flex items-center justify-between mb-1">
                        <Badge variant={typeColors[event.type]}>{event.type}</Badge>
                        {event.course && (
                          <span className="text-xs text-muted-foreground">{event.course.code}</span>
                        )}
                      </div>
                      <p className="font-medium text-sm">{event.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {event.isAllDay ? "All day" : formatDateTime(event.startTime)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
