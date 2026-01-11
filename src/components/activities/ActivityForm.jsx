import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const CATEGORIES = [
  { value: 'health', label: 'Health', color: '#22c55e' },
  { value: 'learning', label: 'Learning', color: '#3b82f6' },
  { value: 'fun', label: 'Fun', color: '#a855f7' },
  { value: 'obligation', label: 'Obligation', color: '#f97316' },
  { value: 'social', label: 'Social', color: '#ec4899' },
  { value: 'projects', label: 'Projects', color: '#06b6d4' },
];

const defaultActivity = {
  name: '',
  name_he: '',
  category: 'learning',
  frequency_type: 'weekly',
  target_sessions_min: 2,
  target_sessions_max: 3,
  duration_min: 30,
  duration_max: 45,
  priority: 3,
  time_preference: 'any',
  allowed_days: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
  energy_level: 'medium',
  location: '',
  proof_requirement: 'summary',
  reminder_lead_minutes: 30,
  nudge_interval_minutes: 5,
  max_nudges: 5,
  max_snoozes: 3,
  is_active: true,
  color: '#6366f1',
  notes: ''
};

export default function ActivityForm({ activity, open, onClose, onSave, people = [] }) {
  const [form, setForm] = useState(defaultActivity);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (activity) {
      setForm({ ...defaultActivity, ...activity });
    } else {
      setForm(defaultActivity);
    }
  }, [activity, open]);

  const handleDayToggle = (day) => {
    const days = form.allowed_days || [];
    if (days.includes(day)) {
      setForm({ ...form, allowed_days: days.filter(d => d !== day) });
    } else {
      setForm({ ...form, allowed_days: [...days, day] });
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    await onSave(form);
    setIsSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {activity ? 'Edit Activity' : 'New Activity'}
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="basic">Basic Info</TabsTrigger>
            <TabsTrigger value="schedule">Schedule</TabsTrigger>
            <TabsTrigger value="badger">Badger Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Activity name"
                />
              </div>
              <div className="space-y-2">
                <Label>Hebrew Name</Label>
                <Input
                  value={form.name_he}
                  onChange={(e) => setForm({ ...form, name_he: e.target.value })}
                  placeholder="שם בעברית"
                  dir="rtl"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category *</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(c => (
                      <SelectItem key={c.value} value={c.value}>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: c.color }} />
                          {c.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Color</Label>
                <div className="flex gap-2">
                  <Input
                    type="color"
                    value={form.color}
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                    className="w-12 h-10 p-1"
                  />
                  <Input
                    value={form.color}
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                    className="flex-1"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Energy Level</Label>
                <Select value={form.energy_level} onValueChange={(v) => setForm({ ...form, energy_level: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low Focus</SelectItem>
                    <SelectItem value="medium">Medium Focus</SelectItem>
                    <SelectItem value="high">High Focus</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Location / Context</Label>
                <Input
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="home, gym, desk..."
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Linked Person (optional)</Label>
              <Select 
                value={form.linked_person_id || '_none'} 
                onValueChange={(v) => setForm({ ...form, linked_person_id: v === '_none' ? null : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="No linked person" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="_none">No linked person</SelectItem>
                  {people.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Any additional notes..."
              />
            </div>
          </TabsContent>

          <TabsContent value="schedule" className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Frequency *</Label>
                <Select value={form.frequency_type} onValueChange={(v) => setForm({ ...form, frequency_type: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="biweekly">Every 2 Weeks</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Priority (1-5)</Label>
                <Select 
                  value={String(form.priority)} 
                  onValueChange={(v) => setForm({ ...form, priority: Number(v) })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5].map(p => (
                      <SelectItem key={p} value={String(p)}>
                        {p} - {p === 5 ? 'Highest' : p === 1 ? 'Lowest' : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Sessions per period (min-max)</Label>
                <div className="flex gap-2 items-center">
                  <Input
                    type="number"
                    min="1"
                    value={form.target_sessions_min}
                    onChange={(e) => setForm({ ...form, target_sessions_min: Number(e.target.value) })}
                    className="w-20"
                  />
                  <span>to</span>
                  <Input
                    type="number"
                    min="1"
                    value={form.target_sessions_max}
                    onChange={(e) => setForm({ ...form, target_sessions_max: Number(e.target.value) })}
                    className="w-20"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Duration (minutes)</Label>
                <div className="flex gap-2 items-center">
                  <Input
                    type="number"
                    min="5"
                    value={form.duration_min}
                    onChange={(e) => setForm({ ...form, duration_min: Number(e.target.value) })}
                    className="w-20"
                  />
                  <span>to</span>
                  <Input
                    type="number"
                    min="5"
                    value={form.duration_max}
                    onChange={(e) => setForm({ ...form, duration_max: Number(e.target.value) })}
                    className="w-20"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Time of Day Preference</Label>
              <Select value={form.time_preference} onValueChange={(v) => setForm({ ...form, time_preference: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="morning">Morning (6-12)</SelectItem>
                  <SelectItem value="afternoon">Afternoon (12-18)</SelectItem>
                  <SelectItem value="evening">Evening (18-23)</SelectItem>
                  <SelectItem value="any">Any Time</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Allowed Days</Label>
              <div className="flex flex-wrap gap-2">
                {DAYS.map((day, i) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleDayToggle(day)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      (form.allowed_days || []).includes(day)
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {DAY_LABELS[i]}
                  </button>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="badger" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Proof Requirement</Label>
              <Select value={form.proof_requirement} onValueChange={(v) => setForm({ ...form, proof_requirement: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="summary">Short Summary</SelectItem>
                  <SelectItem value="summary_plus">Summary + Photo/Link</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Reminder (minutes before)</Label>
                <Input
                  type="number"
                  min="5"
                  value={form.reminder_lead_minutes}
                  onChange={(e) => setForm({ ...form, reminder_lead_minutes: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Nudge Interval (minutes)</Label>
                <Input
                  type="number"
                  min="5"
                  value={form.nudge_interval_minutes}
                  onChange={(e) => setForm({ ...form, nudge_interval_minutes: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Max Nudges</Label>
                <Input
                  type="number"
                  min="1"
                  value={form.max_nudges}
                  onChange={(e) => setForm({ ...form, max_nudges: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Max Snoozes</Label>
                <Input
                  type="number"
                  min="1"
                  value={form.max_snoozes}
                  onChange={(e) => setForm({ ...form, max_snoozes: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <Checkbox
                id="is_active"
                checked={form.is_active}
                onCheckedChange={(v) => setForm({ ...form, is_active: v })}
              />
              <Label htmlFor="is_active">Activity is active</Label>
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter className="mt-6">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button 
            onClick={handleSubmit}
            disabled={isSubmitting || !form.name}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            {isSubmitting ? 'Saving...' : (activity ? 'Update' : 'Create')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}