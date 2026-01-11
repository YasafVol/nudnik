import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  ArrowLeft, Search, Download, CheckCircle, XCircle, 
  Clock, Play, AlertTriangle, Star
} from "lucide-react";
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format, subDays } from 'date-fns';

const statusConfig = {
  planned: { icon: Clock, color: 'text-slate-500', bg: 'bg-slate-100' },
  reminded: { icon: Clock, color: 'text-blue-500', bg: 'bg-blue-100' },
  started: { icon: Play, color: 'text-amber-500', bg: 'bg-amber-100' },
  completed: { icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-100' },
  skipped: { icon: XCircle, color: 'text-red-500', bg: 'bg-red-100' },
  failed: { icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-100' },
  rescheduled: { icon: Clock, color: 'text-purple-500', bg: 'bg-purple-100' }
};

export default function Logs() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateRange, setDateRange] = useState('week');

  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => base44.entities.Session.list('-scheduled_date', 500)
  });

  const { data: activities = [] } = useQuery({
    queryKey: ['activities'],
    queryFn: () => base44.entities.Activity.list()
  });

  // Filter sessions
  const getDateThreshold = () => {
    switch (dateRange) {
      case 'week': return subDays(new Date(), 7);
      case 'month': return subDays(new Date(), 30);
      case 'all': return new Date(0);
      default: return subDays(new Date(), 7);
    }
  };

  const filteredSessions = sessions.filter(session => {
    const matchesSearch = search === '' || 
      session.activity_name?.toLowerCase().includes(search.toLowerCase()) ||
      session.person_name?.toLowerCase().includes(search.toLowerCase()) ||
      session.summary?.toLowerCase().includes(search.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || session.status === statusFilter;
    
    const matchesDate = new Date(session.scheduled_date) >= getDateThreshold();
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  // Export to CSV
  const exportCSV = () => {
    const headers = [
      'Date', 'Activity', 'Person', 'Scheduled Start', 'Scheduled End',
      'Actual Start', 'Actual End', 'Status', 'Summary', 'Focus', 'Effort', 'Mood',
      'Snoozes', 'Nudges'
    ];
    
    const rows = filteredSessions.map(s => [
      s.scheduled_date,
      s.activity_name,
      s.person_name || '',
      s.scheduled_start,
      s.scheduled_end,
      s.actual_start || '',
      s.actual_end || '',
      s.status,
      `"${(s.summary || '').replace(/"/g, '""')}"`,
      s.focus_rating || '',
      s.effort_rating || '',
      s.mood_rating || '',
      s.snooze_count || 0,
      s.nudge_count || 0
    ]);
    
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nudnik-logs-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-[600px]" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 p-4 md:p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl('Dashboard')}>
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-white">Session Logs</h1>
              <p className="text-slate-400 mt-1 font-mono text-sm">History of all your sessions</p>
            </div>
          </div>
          <Button variant="outline" onClick={exportCSV}>
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Search activities, people, summaries..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="started">Started</SelectItem>
                  <SelectItem value="skipped">Skipped</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="planned">Planned</SelectItem>
                </SelectContent>
              </Select>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Date Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">Last 7 Days</SelectItem>
                  <SelectItem value="month">Last 30 Days</SelectItem>
                  <SelectItem value="all">All Time</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Results count */}
        <p className="text-sm text-slate-500">
          Showing {filteredSessions.length} sessions
        </p>

        {/* Sessions List */}
        <div className="space-y-3">
          {filteredSessions.map(session => {
            const config = statusConfig[session.status] || statusConfig.planned;
            const Icon = config.icon;
            
            return (
              <Card key={session.id} className="hover:shadow-md transition-all">
                <CardContent className="py-4">
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    {/* Date & Status */}
                    <div className="flex items-center gap-3 min-w-[200px]">
                      <div className={`p-2 rounded-lg ${config.bg}`}>
                        <Icon className={`w-4 h-4 ${config.color}`} />
                      </div>
                      <div>
                        <p className="font-medium">
                          {format(new Date(session.scheduled_date), 'EEE, MMM d')}
                        </p>
                        <p className="text-sm text-slate-500">
                          {session.scheduled_start} - {session.scheduled_end}
                        </p>
                      </div>
                    </div>
                    
                    {/* Activity Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-2 h-2 rounded-full" 
                          style={{ backgroundColor: session.color || '#6366f1' }}
                        />
                        <span className="font-medium">{session.activity_name}</span>
                        {session.person_name && (
                          <span className="text-slate-500">with {session.person_name}</span>
                        )}
                      </div>
                      {session.summary && (
                        <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                          "{session.summary}"
                        </p>
                      )}
                    </div>
                    
                    {/* Ratings */}
                    {(session.focus_rating || session.effort_rating || session.mood_rating) && (
                      <div className="flex gap-4 text-sm">
                        {session.focus_rating && (
                          <div className="flex items-center gap-1">
                            <span className="text-slate-500">Focus:</span>
                            <div className="flex">
                              {Array.from({ length: session.focus_rating }).map((_, i) => (
                                <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {/* Status Badge */}
                    <Badge className={`${config.bg} ${config.color} border-0 capitalize`}>
                      {session.status}
                    </Badge>
                    
                    {/* Snooze/Nudge Count */}
                    {(session.snooze_count > 0 || session.nudge_count > 0) && (
                      <div className="text-xs text-slate-500">
                        {session.snooze_count > 0 && <span>{session.snooze_count} snoozes</span>}
                        {session.nudge_count > 0 && <span className="ml-2">{session.nudge_count} nudges</span>}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {filteredSessions.length === 0 && (
          <Card className="p-12 text-center">
            <Clock className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p className="text-slate-500">No sessions found matching your filters</p>
          </Card>
        )}
      </div>
    </div>
  );
}