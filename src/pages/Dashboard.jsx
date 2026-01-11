import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarDays, Plus, MessageCircle, AlertTriangle, Clock, CheckCircle } from "lucide-react";
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

import TodayCard from '@/components/dashboard/TodayCard';
import QuickStats from '@/components/dashboard/QuickStats';
import SummaryModal from '@/components/dashboard/SummaryModal';

export default function Dashboard() {
  const queryClient = useQueryClient();
  const today = format(new Date(), 'yyyy-MM-dd');
  const [summarySession, setSummarySession] = useState(null);

  const { data: sessions = [], isLoading: loadingSessions } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => base44.entities.Session.list('-scheduled_date', 100)
  });

  const { data: activities = [] } = useQuery({
    queryKey: ['activities'],
    queryFn: () => base44.entities.Activity.list()
  });

  const { data: settings = {} } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const list = await base44.entities.UserSettings.list();
      return list[0] || {};
    }
  });

  const updateSession = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Session.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sessions'] })
  });

  const todaySessions = sessions
    .filter(s => s.scheduled_date === today)
    .sort((a, b) => a.scheduled_start.localeCompare(b.scheduled_start));

  const overdueSessions = sessions.filter(s => {
    if (s.status !== 'planned' && s.status !== 'reminded') return false;
    const sessionDateTime = new Date(`${s.scheduled_date}T${s.scheduled_start}`);
    return sessionDateTime < new Date();
  });

  const upcomingSession = todaySessions.find(s => 
    ['planned', 'reminded', 'started'].includes(s.status)
  );

  const handleStart = async (session) => {
    await updateSession.mutateAsync({
      id: session.id,
      data: {
        status: 'started',
        actual_start: format(new Date(), 'HH:mm')
      }
    });
  };

  const handleComplete = (session) => {
    setSummarySession(session);
  };

  const handleSkip = async (session) => {
    await updateSession.mutateAsync({
      id: session.id,
      data: { status: 'skipped' }
    });
  };

  const handleSummarySubmit = async (summaryData) => {
    await updateSession.mutateAsync({
      id: summarySession.id,
      data: {
        ...summaryData,
        status: 'completed',
        actual_end: format(new Date(), 'HH:mm')
      }
    });
    setSummarySession(null);
  };

  if (loadingSessions) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          <Skeleton className="h-12 w-64" />
          <div className="grid grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <Skeleton key={i} className="h-24" />)}
          </div>
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 p-4 md:p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              NUDNIK
              <span className="text-sm font-normal text-slate-600 ml-3 font-mono">נודניק</span>
            </h1>
            <p className="text-slate-500 mt-1 font-mono text-xs uppercase tracking-wider">
              {format(new Date(), 'EEEE, MMMM d, yyyy')}
            </p>
          </div>
          <div className="flex gap-2">
            <Link to={createPageUrl('Calendar')}>
              <Button variant="outline" className="border-slate-700 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 font-mono text-xs">
                <CalendarDays className="w-4 h-4 mr-2" />
                CALENDAR
              </Button>
            </Link>
            <a 
              href={base44.agents.getWhatsAppConnectURL('nudnik')}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button className="bg-green-600 hover:bg-green-700 font-mono text-xs">
                <MessageCircle className="w-4 h-4 mr-2" />
                WHATSAPP
              </Button>
            </a>
          </div>
        </div>

        {/* Quick Stats */}
        <QuickStats sessions={sessions} activities={activities} />

        {/* WhatsApp Notice */}
        {!settings.whatsapp_opted_in && (
          <Card className="border-cyan-500/50 bg-slate-900 border-l-4">
            <CardContent className="pt-4">
              <div className="flex items-start gap-3">
                <MessageCircle className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-cyan-400 uppercase tracking-wide text-xs font-mono">WhatsApp Integration Required</h3>
                  <p className="text-xs text-slate-500 mt-1 font-mono">
                    Connect WhatsApp to enable automated reminders and check-ins. Click button above to initialize connection.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Overdue Sessions */}
        {overdueSessions.length > 0 && (
          <Card className="border-red-500 bg-slate-900 border-l-4">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-red-400 uppercase tracking-wide text-xs font-mono">
                <AlertTriangle className="w-4 h-4" />
                Overdue Sessions ({overdueSessions.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 md:grid-cols-2">
                {overdueSessions.slice(0, 4).map(session => (
                  <TodayCard
                    key={session.id}
                    session={session}
                    onStart={handleStart}
                    onComplete={handleComplete}
                    onSkip={handleSkip}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Next Up */}
        {upcomingSession && (
          <Card className="border-cyan-500 bg-slate-900 border-l-4">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-cyan-400 uppercase tracking-wide text-xs font-mono">
                <Clock className="w-4 h-4" />
                Next Up
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TodayCard
                session={upcomingSession}
                onStart={handleStart}
                onComplete={handleComplete}
                onSkip={handleSkip}
              />
            </CardContent>
          </Card>
        )}

        {/* Today's Sessions */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-white">
              <span className="uppercase tracking-wide text-xs font-mono">Today's Schedule</span>
              <Badge variant="outline" className="border-slate-700 text-slate-500 font-mono text-xs">{todaySessions.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {todaySessions.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                <CalendarDays className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No sessions scheduled for today</p>
                <Link to={createPageUrl('Calendar')}>
                  <Button variant="outline" className="mt-4 border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Plan Your Week
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {todaySessions.map(session => (
                  <TodayCard
                    key={session.id}
                    session={session}
                    onStart={handleStart}
                    onComplete={handleComplete}
                    onSkip={handleSkip}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Completed Today */}
        {todaySessions.filter(s => s.status === 'completed').length > 0 && (
          <Card className="border-emerald-500 bg-slate-900 border-l-4">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-emerald-400 uppercase tracking-wide text-xs font-mono">
                <CheckCircle className="w-4 h-4" />
                Completed Today
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {todaySessions.filter(s => s.status === 'completed').map(session => (
                  <div key={session.id} className="flex items-center gap-3 py-2 border-b border-slate-800 last:border-0">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span className="font-medium text-slate-200">{session.activity_name}</span>
                    {session.person_name && (
                      <span className="text-sm text-slate-500">with {session.person_name}</span>
                    )}
                    {session.summary && (
                      <span className="text-sm text-slate-400 ml-auto max-w-xs truncate">
                        "{session.summary}"
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <SummaryModal
        session={summarySession}
        open={!!summarySession}
        onClose={() => setSummarySession(null)}
        onSubmit={handleSummarySubmit}
      />
    </div>
  );
}