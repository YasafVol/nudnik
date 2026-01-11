import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Wand2, Trash2, ArrowLeft } from "lucide-react";
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format, startOfWeek, addDays } from 'date-fns';

import WeeklyCalendar from '@/components/calendar/WeeklyCalendar';
import { generateWeeklySchedule } from '@/components/scheduler/SchedulerEngine';
import SummaryModal from '@/components/dashboard/SummaryModal';

export default function Calendar() {
  const queryClient = useQueryClient();
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const [summarySession, setSummarySession] = useState(null);

  const { data: sessions = [], isLoading: loadingSessions } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => base44.entities.Session.list('-scheduled_date', 200)
  });

  const { data: activities = [], isLoading: loadingActivities } = useQuery({
    queryKey: ['activities'],
    queryFn: () => base44.entities.Activity.list()
  });

  const { data: people = [] } = useQuery({
    queryKey: ['people'],
    queryFn: () => base44.entities.Person.list()
  });

  const { data: blocks = [] } = useQuery({
    queryKey: ['blocks'],
    queryFn: () => base44.entities.AvailabilityBlock.list()
  });

  const { data: settings = {} } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const list = await base44.entities.UserSettings.list();
      return list[0] || {
        buffer_minutes: 15,
        morning_start: '06:00',
        morning_end: '12:00',
        afternoon_start: '12:00',
        afternoon_end: '18:00',
        evening_start: '18:00',
        evening_end: '23:00'
      };
    }
  });

  const createSessions = useMutation({
    mutationFn: (sessionsData) => base44.entities.Session.bulkCreate(sessionsData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
      toast.success('Week scheduled!');
    }
  });

  const deleteSession = useMutation({
    mutationFn: (id) => base44.entities.Session.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
      setSelectedSession(null);
    }
  });

  const updateSession = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Session.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sessions'] })
  });

  const handleGenerateWeek = async () => {
    setIsGenerating(true);
    
    // Delete existing planned sessions for this week
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 0 });
    const weekEnd = addDays(weekStart, 7);
    
    const thisWeekPlanned = sessions.filter(s => {
      const date = new Date(s.scheduled_date);
      return date >= weekStart && date < weekEnd && s.status === 'planned';
    });
    
    for (const session of thisWeekPlanned) {
      await base44.entities.Session.delete(session.id);
    }
    
    // Generate new schedule
    const newSessions = generateWeeklySchedule(
      activities,
      people,
      blocks,
      settings
    );
    
    if (newSessions.length > 0) {
      await createSessions.mutateAsync(newSessions);
    } else {
      toast.error('Could not generate any sessions. Check your activities and availability.');
    }
    
    setIsGenerating(false);
  };

  const handleSessionClick = (session) => {
    setSelectedSession(session);
  };

  const handleStartSession = async () => {
    await updateSession.mutateAsync({
      id: selectedSession.id,
      data: {
        status: 'started',
        actual_start: format(new Date(), 'HH:mm')
      }
    });
    setSelectedSession(null);
  };

  const handleCompleteSession = () => {
    setSummarySession(selectedSession);
    setSelectedSession(null);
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

  if (loadingSessions || loadingActivities) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-[600px]" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl('Dashboard')}>
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-white">Weekly Calendar</h1>
              <p className="text-slate-400 mt-1 font-mono text-sm">Plan and manage your sessions</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={handleGenerateWeek}
              disabled={isGenerating || activities.length === 0}
              className="bg-cyan-600 hover:bg-cyan-700"
            >
              <Wand2 className="w-4 h-4 mr-2" />
              {isGenerating ? 'Generating...' : 'Plan My Week'}
            </Button>
          </div>
        </div>

        {activities.length === 0 && (
          <Card className="border-amber-500/30 bg-slate-900">
            <CardContent className="pt-4">
              <p className="text-amber-400">
                No activities found. <Link to={createPageUrl('Activities')} className="underline font-medium">Add some activities</Link> first to start planning your week.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Calendar */}
        <WeeklyCalendar 
          sessions={sessions} 
          onSessionClick={handleSessionClick}
        />

        {/* Session Detail Modal */}
        {selectedSession && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: selectedSession.color }}
                  />
                  {selectedSession.activity_name}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-slate-500">Date</span>
                    <p className="font-medium">{format(new Date(selectedSession.scheduled_date), 'EEEE, MMM d')}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Time</span>
                    <p className="font-medium">{selectedSession.scheduled_start} - {selectedSession.scheduled_end}</p>
                  </div>
                  {selectedSession.person_name && (
                    <div>
                      <span className="text-slate-500">With</span>
                      <p className="font-medium">{selectedSession.person_name}</p>
                    </div>
                  )}
                  <div>
                    <span className="text-slate-500">Status</span>
                    <Badge className="ml-2 capitalize">{selectedSession.status}</Badge>
                  </div>
                </div>

                {selectedSession.summary && (
                  <div className="pt-2 border-t">
                    <span className="text-sm text-slate-500">Summary</span>
                    <p className="mt-1">{selectedSession.summary}</p>
                  </div>
                )}

                <div className="flex gap-2 pt-4">
                  {selectedSession.status === 'planned' && (
                    <>
                      <Button onClick={handleStartSession} className="flex-1 bg-emerald-600 hover:bg-emerald-700">
                        Start Now
                      </Button>
                      <Button 
                        variant="destructive" 
                        size="icon"
                        onClick={() => deleteSession.mutate(selectedSession.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                  {selectedSession.status === 'started' && (
                    <Button onClick={handleCompleteSession} className="flex-1 bg-blue-600 hover:bg-blue-700">
                      Complete
                    </Button>
                  )}
                  <Button variant="outline" onClick={() => setSelectedSession(null)}>
                    Close
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <SummaryModal
          session={summarySession}
          open={!!summarySession}
          onClose={() => setSummarySession(null)}
          onSubmit={handleSummarySubmit}
        />
      </div>
    </div>
  );
}