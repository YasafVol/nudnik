import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Clock, XCircle, Flame } from "lucide-react";

export default function QuickStats({ sessions, activities }) {
  const today = new Date().toISOString().split('T')[0];
  const todaySessions = sessions.filter(s => s.scheduled_date === today);
  
  const completed = todaySessions.filter(s => s.status === 'completed').length;
  const planned = todaySessions.filter(s => ['planned', 'reminded'].includes(s.status)).length;
  const skipped = todaySessions.filter(s => ['skipped', 'failed'].includes(s.status)).length;
  
  // Calculate streak (consecutive days with at least one completion)
  const calculateStreak = () => {
    const dates = [...new Set(sessions
      .filter(s => s.status === 'completed')
      .map(s => s.scheduled_date))]
      .sort()
      .reverse();
    
    let streak = 0;
    let checkDate = new Date();
    
    for (let i = 0; i < dates.length; i++) {
      const sessionDate = new Date(dates[i]);
      const dayDiff = Math.floor((checkDate - sessionDate) / (1000 * 60 * 60 * 24));
      
      if (dayDiff <= 1) {
        streak++;
        checkDate = sessionDate;
      } else {
        break;
      }
    }
    return streak;
  };

  const stats = [
    {
      label: "Completed",
      value: completed,
      icon: CheckCircle,
      color: "text-emerald-600",
      bg: "bg-emerald-50"
    },
    {
      label: "Remaining",
      value: planned,
      icon: Clock,
      color: "text-blue-600",
      bg: "bg-blue-50"
    },
    {
      label: "Skipped",
      value: skipped,
      icon: XCircle,
      color: "text-red-500",
      bg: "bg-red-50"
    },
    {
      label: "Day Streak",
      value: calculateStreak(),
      icon: Flame,
      color: "text-orange-500",
      bg: "bg-orange-50"
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {stats.map((stat, i) => (
        <Card key={i} className="bg-slate-900 border-slate-800">
          <CardContent className="pt-4 pb-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
                <p className="text-xs text-slate-500 uppercase tracking-wide font-mono">{stat.label}</p>
              </div>
              <p className="text-3xl font-bold text-white font-mono tracking-tighter">{stat.value}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}