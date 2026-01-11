import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Plus, Edit, Trash2, Search, ArrowLeft, 
  Dumbbell, BookOpen, Gamepad2, Briefcase, Users, Code,
  Clock, Zap, MapPin
} from "lucide-react";
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

import ActivityForm from '@/components/activities/ActivityForm';

const categoryConfig = {
  health: { icon: Dumbbell, color: 'bg-green-100 text-green-800', bg: 'bg-green-50' },
  learning: { icon: BookOpen, color: 'bg-blue-100 text-blue-800', bg: 'bg-blue-50' },
  fun: { icon: Gamepad2, color: 'bg-purple-100 text-purple-800', bg: 'bg-purple-50' },
  obligation: { icon: Briefcase, color: 'bg-orange-100 text-orange-800', bg: 'bg-orange-50' },
  social: { icon: Users, color: 'bg-pink-100 text-pink-800', bg: 'bg-pink-50' },
  projects: { icon: Code, color: 'bg-cyan-100 text-cyan-800', bg: 'bg-cyan-50' }
};

export default function Activities() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [editActivity, setEditActivity] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const { data: activities = [], isLoading } = useQuery({
    queryKey: ['activities'],
    queryFn: () => base44.entities.Activity.list()
  });

  const { data: people = [] } = useQuery({
    queryKey: ['people'],
    queryFn: () => base44.entities.Person.list()
  });

  const createActivity = useMutation({
    mutationFn: (data) => base44.entities.Activity.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      setShowForm(false);
    }
  });

  const updateActivity = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Activity.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      setEditActivity(null);
      setShowForm(false);
    }
  });

  const deleteActivity = useMutation({
    mutationFn: (id) => base44.entities.Activity.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['activities'] })
  });

  const handleSave = async (data) => {
    if (editActivity) {
      await updateActivity.mutateAsync({ id: editActivity.id, data });
    } else {
      await createActivity.mutateAsync(data);
    }
  };

  const filteredActivities = activities.filter(a =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    (a.name_he && a.name_he.includes(search))
  );

  const groupedActivities = filteredActivities.reduce((acc, activity) => {
    const cat = activity.category || 'other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(activity);
    return acc;
  }, {});

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          <Skeleton className="h-12 w-64" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-48" />)}
          </div>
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
              <h1 className="text-3xl font-bold text-white">Activities</h1>
              <p className="text-slate-400 mt-1 font-mono text-sm">Manage your hobbies and obligations</p>
            </div>
          </div>
          <Button 
            onClick={() => { setEditActivity(null); setShowForm(true); }}
            className="bg-cyan-600 hover:bg-cyan-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Activity
          </Button>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search activities..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Activities by Category */}
        {Object.entries(groupedActivities).map(([category, categoryActivities]) => {
          const config = categoryConfig[category] || categoryConfig.projects;
          const Icon = config.icon;
          
          return (
            <div key={category}>
              <div className="flex items-center gap-2 mb-4">
                <div className={`p-2 rounded-lg ${config.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-semibold capitalize text-slate-700">{category}</h2>
                <Badge variant="outline">{categoryActivities.length}</Badge>
              </div>
              
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {categoryActivities.map(activity => (
                  <Card 
                    key={activity.id} 
                    className={`hover:shadow-lg transition-all ${!activity.is_active ? 'opacity-60' : ''}`}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: activity.color || '#6366f1' }}
                          />
                          <CardTitle className="text-lg">{activity.name}</CardTitle>
                        </div>
                        <div className="flex gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => { setEditActivity(activity); setShowForm(true); }}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                            onClick={() => deleteActivity.mutate(activity.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      {activity.name_he && (
                        <p className="text-sm text-slate-500" dir="rtl">{activity.name_he}</p>
                      )}
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-4 text-slate-600">
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>{activity.duration_min}-{activity.duration_max || activity.duration_min} min</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="font-medium">{activity.target_sessions_min}-{activity.target_sessions_max || activity.target_sessions_min}x</span>
                            <span className="capitalize">/{activity.frequency_type}</span>
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap gap-2">
                          <Badge variant="outline" className="text-xs">
                            <Zap className="w-3 h-3 mr-1" />
                            {activity.energy_level || 'medium'} focus
                          </Badge>
                          {activity.time_preference && activity.time_preference !== 'any' && (
                            <Badge variant="outline" className="text-xs capitalize">
                              {activity.time_preference}
                            </Badge>
                          )}
                          {activity.location && (
                            <Badge variant="outline" className="text-xs">
                              <MapPin className="w-3 h-3 mr-1" />
                              {activity.location}
                            </Badge>
                          )}
                        </div>

                        {activity.linked_person_id && (
                          <p className="text-xs text-slate-500">
                            Linked: {people.find(p => p.id === activity.linked_person_id)?.name}
                          </p>
                        )}

                        <div className="flex items-center justify-between pt-2 border-t">
                          <span className="text-xs text-slate-500">
                            Priority: {'★'.repeat(activity.priority || 3)}{'☆'.repeat(5 - (activity.priority || 3))}
                          </span>
                          {!activity.is_active && (
                            <Badge variant="secondary" className="text-xs">Inactive</Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}

        {filteredActivities.length === 0 && (
          <Card className="p-12 text-center">
            <p className="text-slate-500 mb-4">No activities found</p>
            <Button onClick={() => { setEditActivity(null); setShowForm(true); }}>
              <Plus className="w-4 h-4 mr-2" />
              Create your first activity
            </Button>
          </Card>
        )}

        <ActivityForm
          activity={editActivity}
          open={showForm}
          onClose={() => { setShowForm(false); setEditActivity(null); }}
          onSave={handleSave}
          people={people}
        />
      </div>
    </div>
  );
}