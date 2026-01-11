import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { format, startOfWeek, addDays, isSameDay, addWeeks, subWeeks } from "date-fns";

const timeSlots = [];
for (let h = 6; h <= 23; h++) {
  timeSlots.push(`${h.toString().padStart(2, '0')}:00`);
}

const categoryColors = {
  health: '#22c55e',
  learning: '#3b82f6',
  fun: '#a855f7',
  obligation: '#f97316',
  social: '#ec4899',
  projects: '#06b6d4'
};

export default function WeeklyCalendar({ sessions, onSessionClick }) {
  const [weekStart, setWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 0 }));
  
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  
  const getSessionsForDay = (date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return sessions.filter(s => s.scheduled_date === dateStr);
  };

  const getSessionStyle = (session) => {
    const [startH, startM] = session.scheduled_start.split(':').map(Number);
    const [endH, endM] = session.scheduled_end.split(':').map(Number);
    
    const startMinutes = (startH - 6) * 60 + startM;
    const endMinutes = (endH - 6) * 60 + endM;
    const duration = endMinutes - startMinutes;
    
    return {
      top: `${(startMinutes / 60) * 60}px`,
      height: `${Math.max((duration / 60) * 60, 30)}px`,
      backgroundColor: session.color || categoryColors[session.category] || '#6366f1'
    };
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b bg-slate-50/50">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl">Weekly Schedule</CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={() => setWeekStart(subWeeks(weekStart, 1))}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm font-medium min-w-[200px] text-center">
              {format(weekStart, 'MMM d')} - {format(addDays(weekStart, 6), 'MMM d, yyyy')}
            </span>
            <Button variant="outline" size="icon" onClick={() => setWeekStart(addWeeks(weekStart, 1))}>
              <ChevronRight className="w-4 h-4" />
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setWeekStart(startOfWeek(new Date(), { weekStartsOn: 0 }))}
            >
              Today
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="flex">
          {/* Time column */}
          <div className="w-16 flex-shrink-0 border-r">
            <div className="h-12 border-b" />
            {timeSlots.map(time => (
              <div key={time} className="h-[60px] text-xs text-slate-400 pr-2 text-right pt-0">
                {time}
              </div>
            ))}
          </div>
          
          {/* Days columns */}
          <div className="flex-1 flex overflow-x-auto">
            {days.map((day, dayIndex) => {
              const isToday = isSameDay(day, new Date());
              const daySessions = getSessionsForDay(day);
              
              return (
                <div 
                  key={dayIndex} 
                  className={`flex-1 min-w-[120px] border-r last:border-r-0 ${
                    isToday ? 'bg-blue-50/30' : ''
                  }`}
                >
                  {/* Day header */}
                  <div className={`h-12 border-b p-2 text-center sticky top-0 bg-white ${
                    isToday ? 'bg-blue-50' : ''
                  }`}>
                    <div className="text-xs text-slate-500 uppercase">
                      {format(day, 'EEE')}
                    </div>
                    <div className={`text-lg font-semibold ${
                      isToday ? 'text-blue-600' : 'text-slate-800'
                    }`}>
                      {format(day, 'd')}
                    </div>
                  </div>
                  
                  {/* Time slots */}
                  <div className="relative" style={{ height: `${timeSlots.length * 60}px` }}>
                    {/* Grid lines */}
                    {timeSlots.map((_, i) => (
                      <div 
                        key={i} 
                        className="absolute w-full border-b border-slate-100"
                        style={{ top: `${i * 60}px`, height: '60px' }}
                      />
                    ))}
                    
                    {/* Sessions */}
                    {daySessions.map((session, si) => (
                      <div
                        key={session.id || si}
                        className="absolute left-1 right-1 rounded-md px-2 py-1 cursor-pointer 
                                   text-white text-xs overflow-hidden hover:opacity-90 transition-opacity
                                   shadow-sm"
                        style={getSessionStyle(session)}
                        onClick={() => onSessionClick?.(session)}
                      >
                        <div className="font-medium truncate">{session.activity_name}</div>
                        <div className="opacity-80 truncate">
                          {session.scheduled_start}
                          {session.person_name && ` • ${session.person_name}`}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}