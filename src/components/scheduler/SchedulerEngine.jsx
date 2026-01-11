import { addDays, format, startOfWeek, parse, isWithinInterval } from 'date-fns';

const categoryColors = {
  health: '#22c55e',
  learning: '#3b82f6',
  fun: '#a855f7',
  obligation: '#f97316',
  social: '#ec4899',
  projects: '#06b6d4'
};

export function generateWeeklySchedule(activities, people, blocks, settings, existingSessions = []) {
  const sessions = [];
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 0 });
  
  // Build time slots map for the week
  const timeSlots = buildTimeSlots(weekStart, blocks, settings);
  
  // Sort activities by priority (highest first)
  const sortedActivities = [...activities]
    .filter(a => a.is_active)
    .sort((a, b) => (b.priority || 3) - (a.priority || 3));
  
  // Track scheduled sessions per activity this week
  const activitySessionCount = {};
  
  for (const activity of sortedActivities) {
    const targetSessions = activity.target_sessions_min || 1;
    activitySessionCount[activity.id] = 0;
    
    // Get allowed days for this activity
    const allowedDays = activity.allowed_days || ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const dayNames = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    
    // Spread sessions across the week
    const daysToSchedule = selectBestDays(allowedDays, targetSessions, dayNames);
    
    for (const dayIndex of daysToSchedule) {
      if (activitySessionCount[activity.id] >= targetSessions) break;
      
      const date = addDays(weekStart, dayIndex);
      const dateStr = format(date, 'yyyy-MM-dd');
      
      // Find a good time slot for this activity
      const slot = findTimeSlot(
        dateStr,
        activity,
        timeSlots,
        sessions,
        settings
      );
      
      if (slot) {
        const duration = activity.duration_min || 30;
        const endTime = addMinutes(slot.start, duration);
        
        // Check if this is a person-linked activity
        let personId = activity.linked_person_id;
        let personName = '';
        if (personId) {
          const person = people.find(p => p.id === personId);
          if (person) personName = person.name;
        }
        
        const session = {
          activity_id: activity.id,
          activity_name: activity.name,
          person_id: personId || null,
          person_name: personName,
          scheduled_date: dateStr,
          scheduled_start: formatTime(slot.start),
          scheduled_end: formatTime(endTime),
          status: 'planned',
          category: activity.category,
          color: activity.color || categoryColors[activity.category] || '#6366f1'
        };
        
        sessions.push(session);
        activitySessionCount[activity.id]++;
        
        // Mark slot as used
        markSlotUsed(timeSlots, dateStr, slot.start, endTime, settings.buffer_minutes || 15);
      }
    }
  }
  
  // Handle person-specific sessions (kids needing multiple sessions)
  for (const person of people.filter(p => p.is_active && p.type === 'kid' && p.sessions_per_week)) {
    const existingKidSessions = sessions.filter(s => s.person_id === person.id);
    const needed = (person.sessions_per_week || 2) - existingKidSessions.length;
    
    // Find the teaching activity for this kid
    const teachingActivity = activities.find(a => 
      a.linked_person_id === person.id && 
      a.name.toLowerCase().includes('teach')
    );
    
    if (teachingActivity && needed > 0) {
      const preferredDays = person.preferred_days || ['sun', 'mon', 'tue', 'wed', 'thu', 'fri'];
      const dayNames = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
      
      for (let i = 0; i < needed; i++) {
        for (const day of preferredDays) {
          const dayIndex = dayNames.indexOf(day);
          if (dayIndex === -1) continue;
          
          const date = addDays(weekStart, dayIndex);
          const dateStr = format(date, 'yyyy-MM-dd');
          
          // Check if already have session for this kid on this day
          if (sessions.some(s => s.person_id === person.id && s.scheduled_date === dateStr)) {
            continue;
          }
          
          const slot = findTimeSlot(
            dateStr,
            teachingActivity,
            timeSlots,
            sessions,
            settings
          );
          
          if (slot) {
            const duration = teachingActivity.duration_min || 60;
            const endTime = addMinutes(slot.start, duration);
            
            sessions.push({
              activity_id: teachingActivity.id,
              activity_name: teachingActivity.name,
              person_id: person.id,
              person_name: person.name,
              scheduled_date: dateStr,
              scheduled_start: formatTime(slot.start),
              scheduled_end: formatTime(endTime),
              status: 'planned',
              category: teachingActivity.category,
              color: teachingActivity.color || categoryColors[teachingActivity.category] || '#f97316'
            });
            
            markSlotUsed(timeSlots, dateStr, slot.start, endTime, settings.buffer_minutes || 15);
            break;
          }
        }
      }
    }
  }
  
  return sessions;
}

function buildTimeSlots(weekStart, blocks, settings) {
  const slots = {};
  
  for (let d = 0; d < 7; d++) {
    const date = addDays(weekStart, d);
    const dateStr = format(date, 'yyyy-MM-dd');
    const dayName = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][d];
    
    // Start with full day availability (6am to 11pm in minutes from midnight)
    const available = [{ start: 6 * 60, end: 23 * 60 }];
    
    // Remove blocked times
    for (const block of blocks.filter(b => b.is_active)) {
      const appliesToday = block.is_recurring 
        ? (block.recurring_days || []).includes(dayName)
        : block.specific_date === dateStr;
      
      if (appliesToday) {
        const [blockStartH, blockStartM] = block.start_time.split(':').map(Number);
        const [blockEndH, blockEndM] = block.end_time.split(':').map(Number);
        const blockStart = blockStartH * 60 + blockStartM;
        const blockEnd = blockEndH * 60 + blockEndM;
        
        // Remove this block from available times
        removeTimeRange(available, blockStart, blockEnd);
      }
    }
    
    slots[dateStr] = available;
  }
  
  return slots;
}

function removeTimeRange(available, start, end) {
  for (let i = available.length - 1; i >= 0; i--) {
    const slot = available[i];
    
    if (start >= slot.end || end <= slot.start) {
      continue; // No overlap
    }
    
    if (start <= slot.start && end >= slot.end) {
      available.splice(i, 1); // Completely covered
    } else if (start > slot.start && end < slot.end) {
      // Split the slot
      available.splice(i, 1, 
        { start: slot.start, end: start },
        { start: end, end: slot.end }
      );
    } else if (start <= slot.start) {
      slot.start = end;
    } else {
      slot.end = start;
    }
  }
}

function findTimeSlot(dateStr, activity, timeSlots, existingSessions, settings) {
  const available = timeSlots[dateStr] || [];
  const duration = activity.duration_min || 30;
  const buffer = settings.buffer_minutes || 15;
  
  // Get preferred time range
  let preferredStart = 6 * 60;
  let preferredEnd = 23 * 60;
  
  if (activity.time_preference === 'morning') {
    preferredStart = parseTimeToMinutes(settings.morning_start || '06:00');
    preferredEnd = parseTimeToMinutes(settings.morning_end || '12:00');
  } else if (activity.time_preference === 'afternoon') {
    preferredStart = parseTimeToMinutes(settings.afternoon_start || '12:00');
    preferredEnd = parseTimeToMinutes(settings.afternoon_end || '18:00');
  } else if (activity.time_preference === 'evening') {
    preferredStart = parseTimeToMinutes(settings.evening_start || '18:00');
    preferredEnd = parseTimeToMinutes(settings.evening_end || '23:00');
  }
  
  // Get existing sessions for this day
  const daysSessions = existingSessions.filter(s => s.scheduled_date === dateStr);
  
  // Try to find slot in preferred time first
  for (const slot of available) {
    const searchStart = Math.max(slot.start, preferredStart);
    const searchEnd = Math.min(slot.end, preferredEnd);
    
    for (let time = searchStart; time + duration <= searchEnd; time += 15) {
      if (!hasConflict(time, duration + buffer, daysSessions)) {
        return { start: time };
      }
    }
  }
  
  // Fall back to any available time
  for (const slot of available) {
    for (let time = slot.start; time + duration <= slot.end; time += 15) {
      if (!hasConflict(time, duration + buffer, daysSessions)) {
        return { start: time };
      }
    }
  }
  
  return null;
}

function hasConflict(start, duration, sessions) {
  const end = start + duration;
  
  for (const session of sessions) {
    const [sStartH, sStartM] = session.scheduled_start.split(':').map(Number);
    const [sEndH, sEndM] = session.scheduled_end.split(':').map(Number);
    const sStart = sStartH * 60 + sStartM;
    const sEnd = sEndH * 60 + sEndM;
    
    if (!(end <= sStart || start >= sEnd)) {
      return true;
    }
  }
  
  return false;
}

function markSlotUsed(timeSlots, dateStr, start, end, buffer) {
  const available = timeSlots[dateStr] || [];
  removeTimeRange(available, start - buffer, end + buffer);
}

function selectBestDays(allowedDays, count, dayNames) {
  // Spread days evenly across the week
  const allowedIndices = allowedDays.map(d => dayNames.indexOf(d)).filter(i => i >= 0);
  
  if (allowedIndices.length <= count) {
    return allowedIndices;
  }
  
  // Select evenly spaced days
  const selected = [];
  const step = allowedIndices.length / count;
  
  for (let i = 0; i < count; i++) {
    selected.push(allowedIndices[Math.floor(i * step)]);
  }
  
  return selected;
}

function addMinutes(minutes, add) {
  return minutes + add;
}

function formatTime(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

function parseTimeToMinutes(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}