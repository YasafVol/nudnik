import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Star } from "lucide-react";

function StarRating({ value, onChange, label }) {
  return (
    <div className="flex flex-col gap-1">
      <Label className="text-sm text-slate-600">{label}</Label>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="focus:outline-none"
          >
            <Star
              className={`w-6 h-6 transition-colors ${
                star <= value 
                  ? 'fill-yellow-400 text-yellow-400' 
                  : 'text-slate-300 hover:text-yellow-300'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function SummaryModal({ session, open, onClose, onSubmit }) {
  const [summary, setSummary] = useState('');
  const [focus, setFocus] = useState(0);
  const [effort, setEffort] = useState(0);
  const [mood, setMood] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    await onSubmit({
      summary,
      focus_rating: focus || null,
      effort_rating: effort || null,
      mood_rating: mood || null,
      proof_submitted: summary.length > 0
    });
    setIsSubmitting(false);
    setSummary('');
    setFocus(0);
    setEffort(0);
    setMood(0);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="text-2xl">📝</span>
            Session Summary
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div>
            <p className="text-sm text-slate-500 mb-2">
              {session?.activity_name} • {session?.scheduled_date}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="summary">What did you do? What's next? Any blockers?</Label>
            <Textarea
              id="summary"
              placeholder="1-3 sentences about your session..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="min-h-[100px]"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <StarRating value={focus} onChange={setFocus} label="Focus" />
            <StarRating value={effort} onChange={setEffort} label="Effort" />
            <StarRating value={mood} onChange={setMood} label="Mood" />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Skip for now
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={isSubmitting}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            {isSubmitting ? 'Saving...' : 'Save Summary'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}