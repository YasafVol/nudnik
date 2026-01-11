import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Plus, Edit, Trash2, ArrowLeft, 
  Baby, Users, Heart, Briefcase, Phone, Calendar
} from "lucide-react";
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format } from 'date-fns';

import PersonForm from '@/components/people/PersonForm';

const typeConfig = {
  kid: { icon: Baby, color: 'bg-amber-100 text-amber-800' },
  friend: { icon: Users, color: 'bg-blue-100 text-blue-800' },
  family: { icon: Heart, color: 'bg-pink-100 text-pink-800' },
  colleague: { icon: Briefcase, color: 'bg-slate-100 text-slate-800' }
};

const dayLabels = {
  sun: 'Sun', mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat'
};

export default function People() {
  const queryClient = useQueryClient();
  const [editPerson, setEditPerson] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const { data: people = [], isLoading } = useQuery({
    queryKey: ['people'],
    queryFn: () => base44.entities.Person.list()
  });

  const createPerson = useMutation({
    mutationFn: (data) => base44.entities.Person.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['people'] });
      setShowForm(false);
    }
  });

  const updatePerson = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Person.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['people'] });
      setEditPerson(null);
      setShowForm(false);
    }
  });

  const deletePerson = useMutation({
    mutationFn: (id) => base44.entities.Person.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['people'] })
  });

  const handleSave = async (data) => {
    if (editPerson) {
      await updatePerson.mutateAsync({ id: editPerson.id, data });
    } else {
      await createPerson.mutateAsync(data);
    }
  };

  const groupedPeople = people.reduce((acc, person) => {
    const type = person.type || 'friend';
    if (!acc[type]) acc[type] = [];
    acc[type].push(person);
    return acc;
  }, {});

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          <Skeleton className="h-12 w-64" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1,2,3].map(i => <Skeleton key={i} className="h-40" />)}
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
              <h1 className="text-3xl font-bold text-white">People</h1>
              <p className="text-slate-400 mt-1 font-mono text-sm">Kids, friends, and contacts for scheduled activities</p>
            </div>
          </div>
          <Button 
            onClick={() => { setEditPerson(null); setShowForm(true); }}
            className="bg-pink-600 hover:bg-pink-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Person
          </Button>
        </div>

        {/* People by Type */}
        {Object.entries(groupedPeople).map(([type, typePeople]) => {
          const config = typeConfig[type] || typeConfig.friend;
          const Icon = config.icon;
          
          return (
            <div key={type}>
              <div className="flex items-center gap-2 mb-4">
                <div className={`p-2 rounded-lg ${config.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-semibold capitalize text-slate-700">{type}s</h2>
                <Badge variant="outline">{typePeople.length}</Badge>
              </div>
              
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {typePeople.map(person => (
                  <Card 
                    key={person.id} 
                    className={`hover:shadow-lg transition-all ${!person.is_active ? 'opacity-60' : ''}`}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-lg">{person.name}</CardTitle>
                        <div className="flex gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => { setEditPerson(person); setShowForm(true); }}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                            onClick={() => deletePerson.mutate(person.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3 text-sm">
                        {person.phone && (
                          <div className="flex items-center gap-2 text-slate-600">
                            <Phone className="w-4 h-4" />
                            <span>{person.phone}</span>
                          </div>
                        )}
                        
                        {person.type === 'kid' && person.sessions_per_week && (
                          <div className="flex items-center gap-2 text-slate-600">
                            <Calendar className="w-4 h-4" />
                            <span>{person.sessions_per_week}x per week</span>
                          </div>
                        )}
                        
                        {person.type === 'friend' && person.call_frequency && (
                          <div className="flex items-center gap-2 text-slate-600">
                            <Phone className="w-4 h-4" />
                            <span className="capitalize">{person.call_frequency.replace('_', ' ')}</span>
                          </div>
                        )}
                        
                        {person.preferred_days?.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {person.preferred_days.map(day => (
                              <Badge key={day} variant="outline" className="text-xs">
                                {dayLabels[day]}
                              </Badge>
                            ))}
                          </div>
                        )}
                        
                        {person.last_contact_date && (
                          <p className="text-xs text-slate-500">
                            Last contact: {format(new Date(person.last_contact_date), 'MMM d, yyyy')}
                          </p>
                        )}
                        
                        {person.notes && (
                          <p className="text-xs text-slate-500 italic">{person.notes}</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}

        {people.length === 0 && (
          <Card className="p-12 text-center">
            <Users className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p className="text-slate-500 mb-4">No people added yet</p>
            <Button onClick={() => { setEditPerson(null); setShowForm(true); }}>
              <Plus className="w-4 h-4 mr-2" />
              Add your first person
            </Button>
          </Card>
        )}

        <PersonForm
          person={editPerson}
          open={showForm}
          onClose={() => { setShowForm(false); setEditPerson(null); }}
          onSave={handleSave}
        />
      </div>
    </div>
  );
}