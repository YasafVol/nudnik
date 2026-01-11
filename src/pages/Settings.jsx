import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { ArrowLeft, Clock, Calendar, Bell, Plus, Trash2, Save } from "lucide-react";
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const DAY_LABELS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function Settings() {
  const queryClient = useQueryClient();
  const [settings, setSettings] = useState(null);
  const [newBlock, setNewBlock] = useState(null);

  const { data: settingsData, isLoading: loadingSettings } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const list = await base44.entities.UserSettings.list();
      return list[0] || null;
    }
  });

  const { data: blocks = [], isLoading: loadingBlocks } = useQuery({
    queryKey: ['blocks'],
    queryFn: () => base44.entities.AvailabilityBlock.list()
  });

  useEffect(() => {
    if (settingsData) {
      setSettings(settingsData);
    } else {
      setSettings({
        timezone: 'Asia/Jerusalem',
        daily_max_minutes: 480,
        buffer_minutes: 15,
        morning_start: '06:00',
        morning_end: '12:00',
        afternoon_start: '12:00',
        afternoon_end: '18:00',
        evening_start: '18:00',
        evening_end: '23:00',
        preferred_language: 'both',
        escalation_tone: 'polite',
        week_starts_on: 'sunday'
      });
    }
  }, [settingsData]);

  const saveSettings = useMutation({
    mutationFn: async (data) => {
      if (settingsData?.id) {
        return base44.entities.UserSettings.update(settingsData.id, data);
      } else {
        return base44.entities.UserSettings.create(data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast.success('Settings saved!');
    }
  });

  const createBlock = useMutation({
    mutationFn: (data) => base44.entities.AvailabilityBlock.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blocks'] });
      setNewBlock(null);
      toast.success('Block added!');
    }
  });

  const deleteBlock = useMutation({
    mutationFn: (id) => base44.entities.AvailabilityBlock.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blocks'] });
    }
  });

  const handleDayToggle = (day) => {
    if (!newBlock) return;
    const days = newBlock.recurring_days || [];
    if (days.includes(day)) {
      setNewBlock({ ...newBlock, recurring_days: days.filter(d => d !== day) });
    } else {
      setNewBlock({ ...newBlock, recurring_days: [...days, day] });
    }
  };

  if (loadingSettings || loadingBlocks || !settings) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 p-4 md:p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link to={createPageUrl('Dashboard')}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-white">Settings</h1>
            <p className="text-slate-400 mt-1 font-mono text-sm">Configure your schedule and preferences</p>
          </div>
        </div>

        {/* Time Preferences */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Time Preferences
            </CardTitle>
            <CardDescription>Define when activities can be scheduled</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Morning Hours</Label>
                <div className="flex items-center gap-2">
                  <Input
                    type="time"
                    value={settings.morning_start}
                    onChange={(e) => setSettings({ ...settings, morning_start: e.target.value })}
                    className="w-32"
                  />
                  <span>to</span>
                  <Input
                    type="time"
                    value={settings.morning_end}
                    onChange={(e) => setSettings({ ...settings, morning_end: e.target.value })}
                    className="w-32"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Afternoon Hours</Label>
                <div className="flex items-center gap-2">
                  <Input
                    type="time"
                    value={settings.afternoon_start}
                    onChange={(e) => setSettings({ ...settings, afternoon_start: e.target.value })}
                    className="w-32"
                  />
                  <span>to</span>
                  <Input
                    type="time"
                    value={settings.afternoon_end}
                    onChange={(e) => setSettings({ ...settings, afternoon_end: e.target.value })}
                    className="w-32"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Evening Hours</Label>
                <div className="flex items-center gap-2">
                  <Input
                    type="time"
                    value={settings.evening_start}
                    onChange={(e) => setSettings({ ...settings, evening_start: e.target.value })}
                    className="w-32"
                  />
                  <span>to</span>
                  <Input
                    type="time"
                    value={settings.evening_end}
                    onChange={(e) => setSettings({ ...settings, evening_end: e.target.value })}
                    className="w-32"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Timezone</Label>
                <Select 
                  value={settings.timezone} 
                  onValueChange={(v) => setSettings({ ...settings, timezone: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Asia/Jerusalem">Asia/Jerusalem (IST)</SelectItem>
                    <SelectItem value="Europe/London">Europe/London (GMT)</SelectItem>
                    <SelectItem value="America/New_York">America/New_York (EST)</SelectItem>
                    <SelectItem value="America/Los_Angeles">America/Los_Angeles (PST)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6 pt-4 border-t">
              <div className="space-y-2">
                <Label>Daily Max (minutes)</Label>
                <Input
                  type="number"
                  min="60"
                  max="720"
                  value={settings.daily_max_minutes}
                  onChange={(e) => setSettings({ ...settings, daily_max_minutes: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Buffer Between Sessions (min)</Label>
                <Input
                  type="number"
                  min="0"
                  max="60"
                  value={settings.buffer_minutes}
                  onChange={(e) => setSettings({ ...settings, buffer_minutes: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Week Starts On</Label>
                <Select 
                  value={settings.week_starts_on} 
                  onValueChange={(v) => setSettings({ ...settings, week_starts_on: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sunday">Sunday</SelectItem>
                    <SelectItem value="monday">Monday</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notification Preferences */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Notification Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Language</Label>
                <Select 
                  value={settings.preferred_language} 
                  onValueChange={(v) => setSettings({ ...settings, preferred_language: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English Only</SelectItem>
                    <SelectItem value="he">Hebrew Only</SelectItem>
                    <SelectItem value="both">Both (Mixed)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Default Tone</Label>
                <Select 
                  value={settings.escalation_tone} 
                  onValueChange={(v) => setSettings({ ...settings, escalation_tone: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="polite">Polite & Gentle</SelectItem>
                    <SelectItem value="annoying">Persistent & Annoying</SelectItem>
                    <SelectItem value="nudnik">Full Nudnik Mode 🔔</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Availability Blocks */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Blocked Time
            </CardTitle>
            <CardDescription>Times when sessions cannot be scheduled</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Existing Blocks */}
            <div className="space-y-2">
              {blocks.map(block => (
                <div 
                  key={block.id} 
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                >
                  <div>
                    <span className="font-medium">{block.name}</span>
                    <span className="text-slate-500 ml-2">
                      ({block.block_type}) {block.start_time} - {block.end_time}
                    </span>
                    {block.is_recurring && block.recurring_days?.length > 0 && (
                      <span className="text-sm text-slate-400 ml-2">
                        {block.recurring_days.map(d => d.substring(0, 2).toUpperCase()).join(', ')}
                      </span>
                    )}
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    onClick={() => deleteBlock.mutate(block.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Add New Block */}
            {newBlock ? (
              <div className="p-4 border rounded-lg space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input
                      value={newBlock.name || ''}
                      onChange={(e) => setNewBlock({ ...newBlock, name: e.target.value })}
                      placeholder="e.g., Work, Sleep"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select 
                      value={newBlock.block_type || 'blocked'} 
                      onValueChange={(v) => setNewBlock({ ...newBlock, block_type: v })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sleep">Sleep (no scheduling)</SelectItem>
                        <SelectItem value="work">Work (no scheduling)</SelectItem>
                        <SelectItem value="blocked">Blocked (no scheduling)</SelectItem>
                        <SelectItem value="quiet_hours">Quiet Hours (no WhatsApp)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Start Time</Label>
                    <Input
                      type="time"
                      value={newBlock.start_time || ''}
                      onChange={(e) => setNewBlock({ ...newBlock, start_time: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>End Time</Label>
                    <Input
                      type="time"
                      value={newBlock.end_time || ''}
                      onChange={(e) => setNewBlock({ ...newBlock, end_time: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Days (for recurring)</Label>
                  <div className="flex flex-wrap gap-2">
                    {DAYS.map((day, i) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => handleDayToggle(day)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                          (newBlock.recurring_days || []).includes(day)
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {DAY_LABELS[i]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button 
                    onClick={() => createBlock.mutate({
                      ...newBlock,
                      is_recurring: true,
                      is_active: true
                    })}
                    disabled={!newBlock.name || !newBlock.start_time || !newBlock.end_time}
                  >
                    Add Block
                  </Button>
                  <Button variant="outline" onClick={() => setNewBlock(null)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <Button 
                variant="outline" 
                onClick={() => setNewBlock({ recurring_days: [] })}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Blocked Time
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button 
            onClick={() => saveSettings.mutate(settings)}
            disabled={saveSettings.isPending}
            className="bg-cyan-600 hover:bg-cyan-700"
          >
            <Save className="w-4 h-4 mr-2" />
            {saveSettings.isPending ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </div>
    </div>
  );
}