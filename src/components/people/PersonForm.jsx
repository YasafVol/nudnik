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

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const defaultPerson = {
  name: '',
  type: 'friend',
  preferred_days: [],
  preferred_times: [],
  sessions_per_week: 1,
  call_frequency: 'weekly',
  phone: '',
  notes: '',
  is_active: true
};

export default function PersonForm({ person, open, onClose, onSave }) {
  const [form, setForm] = useState(defaultPerson);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (person) {
      setForm({ ...defaultPerson, ...person });
    } else {
      setForm(defaultPerson);
    }
  }, [person, open]);

  const handleDayToggle = (day) => {
    const days = form.preferred_days || [];
    if (days.includes(day)) {
      setForm({ ...form, preferred_days: days.filter(d => d !== day) });
    } else {
      setForm({ ...form, preferred_days: [...days, day] });
    }
  };

  const handleTimeToggle = (time) => {
    const times = form.preferred_times || [];
    if (times.includes(time)) {
      setForm({ ...form, preferred_times: times.filter(t => t !== time) });
    } else {
      setForm({ ...form, preferred_times: [...times, time] });
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    await onSave(form);
    setIsSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {person ? 'Edit Person' : 'Add Person'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Name *</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Person's name"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Type *</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="kid">Kid</SelectItem>
                  <SelectItem value="friend">Friend</SelectItem>
                  <SelectItem value="family">Family</SelectItem>
                  <SelectItem value="colleague">Colleague</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+972..."
              />
            </div>
          </div>

          {form.type === 'kid' && (
            <div className="space-y-2">
              <Label>Sessions per Week</Label>
              <Input
                type="number"
                min="1"
                max="7"
                value={form.sessions_per_week}
                onChange={(e) => setForm({ ...form, sessions_per_week: Number(e.target.value) })}
              />
            </div>
          )}

          {form.type === 'friend' && (
            <div className="space-y-2">
              <Label>Call Frequency</Label>
              <Select value={form.call_frequency} onValueChange={(v) => setForm({ ...form, call_frequency: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="biweekly">Every 2 Weeks</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="as_needed">As Needed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label>Preferred Days</Label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((day, i) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleDayToggle(day)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    (form.preferred_days || []).includes(day)
                      ? 'bg-pink-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {DAY_LABELS[i]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Preferred Times</Label>
            <div className="flex flex-wrap gap-2">
              {['morning', 'afternoon', 'evening'].map((time) => (
                <button
                  key={time}
                  type="button"
                  onClick={() => handleTimeToggle(time)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize ${
                    (form.preferred_times || []).includes(time)
                      ? 'bg-pink-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Any notes about this person..."
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button 
            onClick={handleSubmit}
            disabled={isSubmitting || !form.name}
            className="bg-pink-600 hover:bg-pink-700"
          >
            {isSubmitting ? 'Saving...' : (person ? 'Update' : 'Add')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}