import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, CheckCircle, Clock, AlertTriangle } from "lucide-react";
import { format } from "date-fns";

const categoryColors = {
  health: "bg-green-100 text-green-800",
  learning: "bg-blue-100 text-blue-800",
  fun: "bg-purple-100 text-purple-800",
  obligation: "bg-orange-100 text-orange-800",
  social: "bg-pink-100 text-pink-800",
  projects: "bg-cyan-100 text-cyan-800"
};

const statusIcons = {
  planned: Clock,
  reminded: Clock,
  started: Play,
  completed: CheckCircle,
  skipped: AlertTriangle,
  failed: AlertTriangle,
  rescheduled: Clock
};

export default function TodayCard({ session, onStart, onComplete, onSkip }) {
  const StatusIcon = statusIcons[session.status] || Clock;
  const isOverdue = session.status === 'planned' && 
    new Date(`${session.scheduled_date}T${session.scheduled_start}`) < new Date();

  return (
    <Card className={`transition-all bg-slate-900 border ${isOverdue ? 'border-red-500' : 'border-slate-800'}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div 
              className="w-1 h-8 -ml-6" 
              style={{ backgroundColor: session.color || '#06b6d4' }}
            />
            <CardTitle className="text-base font-semibold text-white tracking-tight">
              {session.activity_name}
            </CardTitle>
          </div>
          <Badge className={`${categoryColors[session.category] || 'bg-slate-800 text-slate-500'} border-0 font-mono text-xs uppercase`}>
            {session.category}
          </Badge>
        </div>
        {session.person_name && (
          <p className="text-xs text-slate-500 font-mono">TARGET: {session.person_name}</p>
        )}
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4 text-xs text-slate-500 mb-4 font-mono">
          <div className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            <span>{session.scheduled_start} - {session.scheduled_end}</span>
          </div>
          <div className="flex items-center gap-1">
            <StatusIcon className="w-3 h-3" />
            <span className="uppercase">{session.status}</span>
          </div>
          {isOverdue && (
            <Badge variant="destructive" className="text-xs font-mono uppercase">
              Overdue
            </Badge>
          )}
        </div>

        <div className="flex gap-2">
          {(session.status === 'planned' || session.status === 'reminded') && (
            <>
              <Button 
                onClick={() => onStart(session)}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700"
              >
                <Play className="w-4 h-4 mr-2" />
                Start
              </Button>
              <Button 
                variant="outline"
                onClick={() => onSkip(session)}
                className="text-slate-600"
              >
                Skip
              </Button>
            </>
          )}
          {session.status === 'started' && (
            <Button 
              onClick={() => onComplete(session)}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Done
            </Button>
          )}
          {session.status === 'completed' && (
            <div className="flex items-center gap-2 text-emerald-600">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">Completed!</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}