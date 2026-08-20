import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useToast } from '../../contexts/ToastContext';
import { requestService, CalendarEvent } from '../../services/requestService';
import { ChevronLeft, ChevronRight, Calendar, Clock, User, ExternalLink, RefreshCw } from 'lucide-react';

export const ProviderCalendarPage: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Calendar states
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    if (!user?.uid) return;
    const fetchEvents = async () => {
      setLoading(true);
      const list = await requestService.getCalendarEvents(user.uid);
      setEvents(list);
      setLoading(false);
    };
    fetchEvents();
  }, [user?.uid]);

  // Calendar calculations
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Get calendar cells
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sunday

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Helper to match event with date cell string (YYYY-MM-DD)
  const isEventOnDate = (evt: CalendarEvent, targetDateStr: string) => {
    if (!evt.startTimestamp) return false;
    // Direct YYYY-MM-DD prefix match
    if (evt.startTimestamp.startsWith(targetDateStr)) return true;
    if (evt.startTimestamp.split('T')[0] === targetDateStr) return true;
    
    // Local date string match (handles UTC timezone offset)
    const d = new Date(evt.startTimestamp);
    if (!isNaN(d.getTime())) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      if (`${y}-${m}-${day}` === targetDateStr) return true;
    }
    return false;
  };

  // Map dates to events
  const getEventsForDate = (dateStr: string) => {
    return events.filter(evt => isEventOnDate(evt, dateStr));
  };

  // Build grid of days
  const calendarCells: { dateStr: string; dayNum: number | null; isCurrentMonth: boolean }[] = [];
  
  // Previous month trailing cells helper
  const prevMonthDays = new Date(year, month, 0).getDate();
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const day = prevMonthDays - i;
    const mStr = String((month === 0 ? 12 : month)).padStart(2, '0');
    const yStr = String(month === 0 ? year - 1 : year);
    calendarCells.push({
      dateStr: `${yStr}-${mStr}-${String(day).padStart(2, '0')}`,
      dayNum: day,
      isCurrentMonth: false
    });
  }

  // Current month cells
  for (let day = 1; day <= daysInMonth; day++) {
    const mStr = String(month + 1).padStart(2, '0');
    calendarCells.push({
      dateStr: `${year}-${mStr}-${String(day).padStart(2, '0')}`,
      dayNum: day,
      isCurrentMonth: true
    });
  }

  // Next month leading cells to complete the 6-row layout grid (42 cells)
  const remainingCells = 42 - calendarCells.length;
  for (let day = 1; day <= remainingCells; day++) {
    const mStr = String((month === 11 ? 1 : month + 2)).padStart(2, '0');
    const yStr = String(month === 11 ? year + 1 : year);
    calendarCells.push({
      dateStr: `${yStr}-${mStr}-${String(day).padStart(2, '0')}`,
      dayNum: day,
      isCurrentMonth: false
    });
  }

  const selectedDateEvents = events.filter(evt => isEventOnDate(evt, selectedDate));

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16 font-sans">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Work Calendar</h1>
        <p className="text-xs text-slate-500">View scheduled job bookings and manage work availability slots</p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500 font-medium">Loading calendar events...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left: Monthly Calendar grid */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4">
            
            {/* Calendar Header with Navigation */}
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="font-extrabold text-base text-slate-805">
                {monthNames[month]} {year}
              </h2>
              <div className="flex items-center gap-1.5">
                <button onClick={handlePrevMonth} className="p-2 border rounded-xl hover:bg-slate-50 cursor-pointer">
                  <ChevronLeft className="w-4 h-4 text-slate-700" />
                </button>
                <button onClick={handleNextMonth} className="p-2 border rounded-xl hover:bg-slate-50 cursor-pointer">
                  <ChevronRight className="w-4 h-4 text-slate-700" />
                </button>
              </div>
            </div>

            {/* Days of week header */}
            <div className="grid grid-cols-7 text-center text-xs font-black text-slate-400 py-1.5">
              <span>Sun</span>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
            </div>

            {/* Grid of days */}
            <div className="grid grid-cols-7 border-t border-l border-slate-100 rounded-lg overflow-hidden">
              {calendarCells.map((cell, idx) => {
                const cellEvents = getEventsForDate(cell.dateStr);
                const hasEvents = cellEvents.length > 0;
                const isSelected = cell.dateStr === selectedDate;

                return (
                  <div
                    key={idx}
                    onClick={() => setSelectedDate(cell.dateStr)}
                    className={`h-20 p-1 border-r border-b border-slate-100 flex flex-col justify-between cursor-pointer transition select-none relative ${
                      cell.isCurrentMonth ? 'bg-white' : 'bg-slate-50/50'
                    } ${isSelected ? 'ring-2 ring-blue-500 z-10' : 'hover:bg-slate-50/80'}`}
                  >
                    {/* Day number */}
                    <span className={`text-xs font-bold ${
                      cell.isCurrentMonth 
                        ? (isSelected ? 'text-blue-600 font-extrabold' : 'text-slate-800') 
                        : 'text-slate-400'
                    }`}>
                      {cell.dayNum}
                    </span>

                    {/* Event Indicator badge */}
                    {hasEvents && (
                      <div className="space-y-0.5 max-h-[44px] overflow-hidden">
                        {cellEvents.slice(0, 2).map((evt, eIdx) => (
                          <div
                            key={eIdx}
                            className="bg-blue-100 text-blue-800 text-[8px] font-black px-1 py-0.5 rounded truncate border border-blue-200"
                            title={evt.title}
                          >
                            {evt.title}
                          </div>
                        ))}
                        {cellEvents.length > 2 && (
                          <div className="text-[7px] text-slate-400 font-bold pl-1">
                            +{cellEvents.length - 2} more
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Selected Date details list panel */}
          <div className="bg-white rounded-3xl p-5 border border-slate-205 shadow-sm space-y-4 flex flex-col justify-between min-h-[350px]">
            <div>
              <div className="flex items-center gap-2 border-b pb-3 mb-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                <h3 className="font-extrabold text-sm text-slate-900">
                  Agenda: {new Date(selectedDate).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                </h3>
              </div>

              {selectedDateEvents.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400 font-bold space-y-2">
                  <p>No jobs scheduled on this date.</p>
                  <p className="text-[10px] text-slate-350">Select another date with event indicators to see reservations.</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                  {selectedDateEvents.map((evt) => (
                    <div
                      key={evt.id}
                      className="p-3 border border-slate-200 hover:border-blue-300 rounded-2xl bg-slate-50/50 space-y-2.5 transition"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-extrabold text-xs text-slate-900 truncate flex-1">{evt.title}</p>
                        <span className="px-2 py-0.5 bg-blue-105 text-blue-800 text-[8px] font-black rounded-lg border border-blue-200 uppercase">
                          {evt.status}
                        </span>
                      </div>

                      <div className="space-y-1.5 text-[11px] text-slate-600 font-semibold">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>Slot: {new Date(evt.startTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          <span>Client UID: {evt.customerId.substring(0, 8)}...</span>
                        </div>
                      </div>

                      <button
                        onClick={() => navigate(`/provider/requests/${evt.requestId}`)}
                        className="w-full py-1.5 bg-white border border-slate-250 hover:bg-slate-50 text-[10px] font-black text-slate-700 rounded-xl flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Manage Job Request</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick availability guidelines */}
            <div className="bg-blue-50/50 p-3 rounded-2xl border border-blue-100 text-[10px] text-slate-500 leading-normal font-semibold">
              <span className="font-black text-blue-800 block mb-1">Calendar Integration</span>
              Your appointments sync automatically to your schedules grid once user service request gets accepted.
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
