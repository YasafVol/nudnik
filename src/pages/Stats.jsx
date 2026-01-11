import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, TrendingUp, Target, Clock, Flame, BarChart3 } from "lucide-react";
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format, subDays, startOfWeek, endOfWeek, eachDayOfInterval, differenceInMinutes, parse } from 'date-fns';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';

const COLORS = ['#22c55e', '#3b82f6', '#a855f7', '#f97316', '#ec4899', '#06b6d4'];

export default function Stats() {
  const [dateRange, setDateRange] = useState('month');

  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => base44.entities.Session.list('-scheduled_date', 1000)
  });

  const { data: activities = [] } = useQuery({
    queryKey: ['activities'],
    queryFn: () => base44.entities.Activity.list()
  });

  // Filter by date range
  const getDateThreshold = () => {
    switch (dateRange) {
      case 'week': return subDays(new Date(), 7);
      case 'month': return subDays(new Date(), 30);
      case 'quarter': return subDays(new Date(), 90);
      default: return subDays(new Date(), 30);
    }
  };

  const filteredSessions = sessions.filter(s => 
    new Date(s.scheduled_date) >= getDateThreshold()
  );

  // Calculate metrics
  const completedSessions = filteredSessions.filter(s => s.status === 'completed');
  const skippedSessions = filteredSessions.filter(s => s.status === 'skipped' || s.status === 'failed');
  
  const completionRate = filteredSessions.length > 0 
    ? Math.round((completedSessions.length / filteredSessions.length) * 100) 
    : 0;

  // On-time start rate
  const onTimeStarts = completedSessions.filter(s => {
    if (!s.actual_start) return false;
    const scheduled = parse(s.scheduled_start, 'HH:mm', new Date());
    const actual = parse(s.actual_start, 'HH:mm', new Date());
    return differenceInMinutes(actual, scheduled) <= 5;
  });
  const onTimeRate = completedSessions.length > 0
    ? Math.round((onTimeStarts.length / completedSessions.length) * 100)
    : 0;

  // Total minutes
  const totalMinutes = completedSessions.reduce((sum, s) => {
    const [startH, startM] = s.scheduled_start.split(':').map(Number);
    const [endH, endM] = s.scheduled_end.split(':').map(Number);
    return sum + ((endH * 60 + endM) - (startH * 60 + startM));
  }, 0);

  // Snooze stats
  const totalSnoozes = filteredSessions.reduce((sum, s) => sum + (s.snooze_count || 0), 0);
  const avgSnoozes = filteredSessions.length > 0
    ? (totalSnoozes / filteredSessions.length).toFixed(1)
    : 0;

  // Completion by activity
  const activityStats = activities.map(activity => {
    const activitySessions = filteredSessions.filter(s => s.activity_id === activity.id);
    const completed = activitySessions.filter(s => s.status === 'completed').length;
    return {
      name: activity.name.length > 15 ? activity.name.substring(0, 15) + '...' : activity.name,
      fullName: activity.name,
      completed,
      total: activitySessions.length,
      rate: activitySessions.length > 0 ? Math.round((completed / activitySessions.length) * 100) : 0,
      minutes: activitySessions.filter(s => s.status === 'completed').reduce((sum, s) => {
        const [startH, startM] = s.scheduled_start.split(':').map(Number);
        const [endH, endM] = s.scheduled_end.split(':').map(Number);
        return sum + ((endH * 60 + endM) - (startH * 60 + startM));
      }, 0),
      color: activity.color || COLORS[activities.indexOf(activity) % COLORS.length]
    };
  }).filter(a => a.total > 0).sort((a, b) => b.completed - a.completed);

  // Weekly completion trend
  const weeklyData = [];
  for (let i = 6; i >= 0; i--) {
    const date = subDays(new Date(), i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const daySessions = filteredSessions.filter(s => s.scheduled_date === dateStr);
    const dayCompleted = daySessions.filter(s => s.status === 'completed').length;
    weeklyData.push({
      day: format(date, 'EEE'),
      completed: dayCompleted,
      total: daySessions.length
    });
  }

  // Category distribution
  const categoryData = filteredSessions.reduce((acc, session) => {
    const cat = session.category || 'other';
    if (!acc[cat]) acc[cat] = { name: cat, value: 0 };
    if (session.status === 'completed') acc[cat].value++;
    return acc;
  }, {});
  const categoryChartData = Object.values(categoryData).filter(c => c.value > 0);

  // Calculate streak
  const calculateStreak = () => {
    const dates = [...new Set(completedSessions.map(s => s.scheduled_date))]
      .sort()
      .reverse();
    
    let streak = 0;
    let checkDate = new Date();
    
    for (const dateStr of dates) {
      const sessionDate = new Date(dateStr);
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          <Skeleton className="h-12 w-64" />
          <div className="grid grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <Skeleton key={i} className="h-32" />)}
          </div>
          <Skeleton className="h-80" />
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
              <h1 className="text-3xl font-bold text-white">Statistics</h1>
              <p className="text-slate-400 mt-1 font-mono text-sm">Track your progress and patterns</p>
            </div>
          </div>
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Date Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Last 7 Days</SelectItem>
              <SelectItem value="month">Last 30 Days</SelectItem>
              <SelectItem value="quarter">Last 90 Days</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-emerald-50 border-emerald-200">
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <Target className="w-8 h-8 text-emerald-600" />
                <div>
                  <p className="text-3xl font-bold text-emerald-700">{completionRate}%</p>
                  <p className="text-sm text-emerald-600">Completion Rate</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <Clock className="w-8 h-8 text-blue-600" />
                <div>
                  <p className="text-3xl font-bold text-blue-700">{Math.round(totalMinutes / 60)}h</p>
                  <p className="text-sm text-blue-600">Total Hours</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-orange-50 border-orange-200">
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <Flame className="w-8 h-8 text-orange-500" />
                <div>
                  <p className="text-3xl font-bold text-orange-700">{calculateStreak()}</p>
                  <p className="text-sm text-orange-600">Day Streak</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-purple-50 border-purple-200">
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-8 h-8 text-purple-600" />
                <div>
                  <p className="text-3xl font-bold text-purple-700">{onTimeRate}%</p>
                  <p className="text-sm text-purple-600">On-Time Starts</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Weekly Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Daily Completions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="completed" fill="#22c55e" name="Completed" />
                    <Bar dataKey="total" fill="#e2e8f0" name="Total" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Category Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>By Category</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {categoryChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Activity Stats */}
        <Card>
          <CardHeader>
            <CardTitle>By Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activityStats.slice(0, 10)} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={120} />
                  <Tooltip 
                    formatter={(value, name) => [value, name === 'completed' ? 'Completed' : 'Total']}
                    labelFormatter={(label) => activityStats.find(a => a.name === label)?.fullName || label}
                  />
                  <Legend />
                  <Bar dataKey="completed" fill="#22c55e" name="Completed" />
                  <Bar dataKey="total" fill="#e2e8f0" name="Total" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Additional Stats */}
        <div className="grid md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-4">
              <p className="text-sm text-slate-500">Total Snoozes</p>
              <p className="text-2xl font-bold">{totalSnoozes}</p>
              <p className="text-sm text-slate-500">Avg {avgSnoozes} per session</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-4">
              <p className="text-sm text-slate-500">Sessions Completed</p>
              <p className="text-2xl font-bold">{completedSessions.length}</p>
              <p className="text-sm text-slate-500">of {filteredSessions.length} scheduled</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-4">
              <p className="text-sm text-slate-500">Skipped / Failed</p>
              <p className="text-2xl font-bold text-red-500">{skippedSessions.length}</p>
              <p className="text-sm text-slate-500">
                {filteredSessions.length > 0 
                  ? `${Math.round((skippedSessions.length / filteredSessions.length) * 100)}% skip rate`
                  : 'No sessions'}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}