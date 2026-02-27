import { useState, useEffect, useCallback, useRef } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import interactionPlugin from '@fullcalendar/interaction';
import type { EventDropArg } from '@fullcalendar/core';
import { eventsAPI } from '../api';
import { Event as EventType } from '../types';
import EventModal from './EventModal';
import NaturalLanguageInput, { type QuickAddResult } from './NaturalLanguageInput';

const PADDING_MINUTES = 60;
const MIN_SPAN_MINUTES = 6 * 60;

function toTimeMinutes(d: Date): number {
  return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
}

function formatSlotTime(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(24 * 60, totalMinutes));
  const h = Math.floor(clamped / 60);
  const m = Math.floor(clamped % 60);
  const s = Math.floor((clamped % 1) * 60);
  if (h >= 24) return '24:00:00';
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export default function Calendar() {
  const calendarRef = useRef<InstanceType<typeof FullCalendar>>(null);
  const [events, setEvents] = useState<EventType[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EventType | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [viewRange, setViewRange] = useState<{ start: Date; end: Date } | null>(null);
  const [slotRange, setSlotRange] = useState<{ min: string; max: string }>({
    min: '00:00:00',
    max: '24:00:00',
  });

  const fetchEvents = useCallback(async () => {
    const guestMode = localStorage.getItem('isGuest') === 'true';
    if (guestMode) {
      setIsGuest(true);
      const storedEvents = localStorage.getItem('guestEvents');
      if (storedEvents) {
        setEvents(JSON.parse(storedEvents));
      }
      return;
    }

    try {
      const { data } = await eventsAPI.getEvents();
      setEvents(data);
    } catch (err) {
      if (import.meta.env.DEV) console.error('Failed to fetch events:', err);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  useEffect(() => {
    if (!viewRange) return;
    const { start: viewStart, end: viewEnd } = viewRange;
    const timedInRange = events.filter((e) => {
      if (e.allDay) return false;
      const start = new Date(e.start);
      const end = new Date(e.end);
      return start < viewEnd && end > viewStart;
    });
    if (timedInRange.length === 0) {
      setSlotRange({ min: '00:00:00', max: '24:00:00' });
      return;
    }
    let minM = toTimeMinutes(new Date(timedInRange[0].start));
    let maxM = toTimeMinutes(new Date(timedInRange[0].end));
    for (const e of timedInRange) {
      const s = new Date(e.start);
      const end = new Date(e.end);
      minM = Math.min(minM, toTimeMinutes(s));
      maxM = Math.max(maxM, toTimeMinutes(end));
    }
    minM -= PADDING_MINUTES;
    maxM += PADDING_MINUTES;
    let span = maxM - minM;
    if (span < MIN_SPAN_MINUTES) {
      const half = (MIN_SPAN_MINUTES - span) / 2;
      minM -= half;
      maxM += half;
    }
    setSlotRange({
      min: formatSlotTime(minM),
      max: formatSlotTime(maxM),
    });
  }, [viewRange, events]);

  const handleDatesSet = useCallback((arg: { start: Date; end: Date }) => {
    setViewRange({ start: arg.start, end: arg.end });
  }, []);

  const saveGuestEvents = (newEvents: EventType[]) => {
    localStorage.setItem('guestEvents', JSON.stringify(newEvents));
    setEvents(newEvents);
  };

  const handleDateClick = (arg: any) => {
    setSelectedDate(arg.date);
    setSelectedEvent(null);
    setModalOpen(true);
  };

  const handleEventClick = (arg: any) => {
    const event = events.find((e) => e._id === arg.event.id);
    if (event) {
      setSelectedEvent(event);
      setSelectedDate(null);
      setModalOpen(true);
    }
  };

  const handleEventDrop = async (arg: EventDropArg) => {
    if (isGuest) {
      const updatedEvents = events.map(e =>
        e._id === arg.event.id
          ? { ...e, start: arg.event.start!, end: arg.event.end! }
          : e
      );
      saveGuestEvents(updatedEvents);
      return;
    }

    try {
      await eventsAPI.moveEvent(arg.event.id, arg.event.start!, arg.event.end!);
      await fetchEvents();
    } catch (err) {
      arg.revert();
      if (import.meta.env.DEV) console.error('Failed to move event:', err);
    }
  };

  const handleSave = async () => {
    if (!isGuest) {
      await fetchEvents();
    }
    setModalOpen(false);
    setSelectedEvent(null);
    setSelectedDate(null);
  };

  const handleDelete = async () => {
    if (isGuest && selectedEvent) {
      const updatedEvents = events.filter(e => e._id !== selectedEvent._id);
      saveGuestEvents(updatedEvents);
      setModalOpen(false);
      return;
    }

    if (selectedEvent) {
      try {
        await eventsAPI.deleteEvent(selectedEvent._id);
        await fetchEvents();
        setModalOpen(false);
      } catch (err) {
        if (import.meta.env.DEV) console.error('Failed to delete event:', err);
      }
    }
  };

  const handleGuestEventSave = (eventData: any) => {
    if (selectedEvent) {
      const updatedEvents = events.map(e =>
        e._id === selectedEvent._id ? { ...eventData, _id: selectedEvent._id } : e
      );
      saveGuestEvents(updatedEvents);
    } else {
      saveGuestEvents([...events, eventData]);
    }
  };

  const formatQuickAddSuccessMessage = (title: string, start: Date, end: Date, allDay: boolean): string => {
    const dateStr = `${start.getFullYear()}-${(start.getMonth() + 1).toString().padStart(2, '0')}-${start.getDate().toString().padStart(2, '0')}`;
    if (allDay) {
      return `Added: ${title}, ${dateStr} (all day)`;
    }
    const timeStr = `${start.getHours().toString().padStart(2, '0')}:${start.getMinutes().toString().padStart(2, '0')}-${end.getHours().toString().padStart(2, '0')}:${end.getMinutes().toString().padStart(2, '0')}`;
    return `Added: ${title}, ${dateStr} ${timeStr}`;
  };

  const parsedToEventData = (parsed: any): { eventData: Partial<EventType>; startDateTime: Date; endDateTime: Date; title: string } => {
    let startDateTime: Date;
    let endDateTime: Date;

    if (parsed.date && parsed.allDay) {
      const eventDate = parsed.date instanceof Date ? parsed.date : new Date(parsed.date);
      startDateTime = eventDate;
      endDateTime = new Date(eventDate);
      endDateTime.setHours(23, 59, 59, 999);
    } else if (parsed.date && parsed.startTime) {
      const eventDate = parsed.date instanceof Date ? parsed.date : new Date(parsed.date);
      const [startHours, startMins] = parsed.startTime.split(':').map(Number);
      const [endHours, endMins] = (parsed.endTime || parsed.startTime).split(':').map(Number);
      startDateTime = new Date(eventDate);
      startDateTime.setHours(startHours, startMins, 0, 0);
      endDateTime = new Date(eventDate);
      endDateTime.setHours(endHours, endMins, 0, 0);
    } else if (parsed.startTime) {
      const now = new Date();
      const [startHours, startMins] = parsed.startTime.split(':').map(Number);
      const [endHours, endMins] = (parsed.endTime || parsed.startTime).split(':').map(Number);
      startDateTime = new Date(now);
      startDateTime.setHours(startHours, startMins, 0, 0);
      endDateTime = new Date(now);
      endDateTime.setHours(endHours, endMins, 0, 0);
    } else {
      const now = new Date();
      startDateTime = new Date(now);
      startDateTime.setHours(9, 0, 0, 0);
      endDateTime = new Date(now);
      endDateTime.setHours(10, 0, 0, 0);
    }

    const eventTitle = parsed.title && parsed.title.trim().length > 0 ? parsed.title : 'Untitled Event';
    const eventData: Partial<EventType> = {
      title: eventTitle,
      start: startDateTime.toISOString(),
      end: endDateTime.toISOString(),
      allDay: parsed.allDay || false,
      category: 'General',
      color: '#3174ad',
    };
    return { eventData, startDateTime, endDateTime, title: eventTitle };
  };

  const handleNaturalLanguageSubmit = async (parsed: any): Promise<QuickAddResult> => {
    const items = Array.isArray(parsed) ? parsed : [parsed];
    if (import.meta.env.DEV) console.log('📝 Parsed input:', items.length === 1 ? items[0] : items);

    const created: string[] = [];
    let currentEvents = events;

    for (const one of items) {
      const { eventData, startDateTime, endDateTime, title } = parsedToEventData(one);

      if (isGuest) {
        const newEvent: EventType = {
          _id: 'guest_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
          ...eventData,
        } as EventType;
        currentEvents = [...currentEvents, newEvent];
        saveGuestEvents(currentEvents);
        created.push(formatQuickAddSuccessMessage(title, startDateTime, endDateTime, one.allDay || false));
      } else {
        try {
          await eventsAPI.createEvent(eventData);
          created.push(formatQuickAddSuccessMessage(title, startDateTime, endDateTime, one.allDay || false));
        } catch (err: any) {
          const message = err?.response?.data?.message || err?.message || 'Failed to add event. Please try again.';
          return { success: false, message: `Item ${created.length + 1} failed: ${message}` };
        }
      }
    }

    if (!isGuest && created.length > 0) {
      await fetchEvents();
    }

    if (created.length === 0) {
      return { success: false, message: 'No events to add.' };
    }
    const message = created.length === 1
      ? created[0]
      : `Added ${created.length} events: ${created.map((m) => m.replace(/^Added: /, '')).join('; ')}`;
    const firstStart = items.length > 0 ? parsedToEventData(items[0]).startDateTime : null;
    setTimeout(() => {
      if (firstStart) {
        try {
          calendarRef.current?.getApi()?.gotoDate(firstStart);
        } catch (_) {}
      }
    }, 100);
    return { success: true, message };
  };

  // Static Chinese national holidays (CN statutory) within 2025–2026 academic year
  // and key CUHK-Shenzhen academic calendar dates (from official registry).
  const staticEvents = [
    // Chinese national statutory holidays (2025–2026)
    {
      id: 'cn_national_2025_oct_national_mid_autumn',
      title: 'National Day & Mid-Autumn Holiday (CN Statutory)',
      start: '2025-10-01',
      end: '2025-10-09', // inclusive 1–8 Oct
      allDay: true,
      backgroundColor: '#f97316',
      extendedProps: { location: 'China', category: 'Holiday' },
    },
    {
      id: 'cn_national_2026_feb_spring_festival',
      title: 'Spring Festival / Lunar New Year Holiday (CN Statutory)',
      start: '2026-02-09',
      end: '2026-03-02', // inclusive 9 Feb – 1 Mar
      allDay: true,
      backgroundColor: '#f97316',
      extendedProps: { location: 'China', category: 'Holiday' },
    },
    {
      id: 'cn_national_2026_apr_qingming',
      title: 'Qingming Festival Holiday (CN Statutory)',
      start: '2026-04-04',
      end: '2026-04-07', // inclusive 4–6 Apr
      allDay: true,
      backgroundColor: '#f97316',
      extendedProps: { location: 'China', category: 'Holiday' },
    },
    {
      id: 'cn_national_2026_may_labour_day',
      title: 'Labour Day Holiday (CN Statutory)',
      start: '2026-05-01',
      end: '2026-05-06', // inclusive 1–5 May
      allDay: true,
      backgroundColor: '#f97316',
      extendedProps: { location: 'China', category: 'Holiday' },
    },
    {
      id: 'cn_national_2026_jun_dragon_boat',
      title: 'Dragon Boat Festival Holiday (CN Statutory)',
      start: '2026-06-19',
      end: '2026-06-22', // inclusive 19–21 Jun
      allDay: true,
      backgroundColor: '#f97316',
      extendedProps: { location: 'China', category: 'Holiday' },
    },

    // CUHK-Shenzhen academic calendar key dates (2025–2026)
    {
      id: 'cuhksz_2025_entrance_ceremony',
      title: '2025 Entrance Ceremony (CUHK-Shenzhen)',
      start: '2025-08-30',
      end: '2025-08-31',
      allDay: true,
      backgroundColor: '#0f766e',
      extendedProps: { location: 'CUHK-Shenzhen', category: 'Academic' },
    },
    {
      id: 'cuhksz_2025_term1_add_drop',
      title: 'Term 1 Add/Drop Period (CUHK-Shenzhen)',
      start: '2025-08-31',
      end: '2025-09-13', // inclusive 31 Aug – 12 Sep
      allDay: true,
      backgroundColor: '#0f766e',
      extendedProps: { location: 'CUHK-Shenzhen', category: 'Academic' },
    },
    {
      id: 'cuhksz_2025_term1_begin',
      title: 'Term 1 Begins (CUHK-Shenzhen)',
      start: '2025-09-01',
      end: '2025-09-02',
      allDay: true,
      backgroundColor: '#0f766e',
      extendedProps: { location: 'CUHK-Shenzhen', category: 'Academic' },
    },
    {
      id: 'cuhksz_2025_makeup_wed_classes',
      title: 'Make-up: Wednesday Classes (CUHK-Shenzhen)',
      start: '2025-09-28',
      end: '2025-09-29',
      allDay: true,
      backgroundColor: '#0f766e',
      extendedProps: { location: 'CUHK-Shenzhen', category: 'Academic' },
    },
    {
      id: 'cuhksz_2025_term1_last_teaching',
      title: 'Term 1 Last Teaching Day (CUHK-Shenzhen)',
      start: '2025-12-12',
      end: '2025-12-13',
      allDay: true,
      backgroundColor: '#0f766e',
      extendedProps: { location: 'CUHK-Shenzhen', category: 'Academic' },
    },
    {
      id: 'cuhksz_2025_term1_exams',
      title: 'Term 1 Examinations (CUHK-Shenzhen)',
      start: '2025-12-14',
      end: '2025-12-22', // inclusive 14–21 Dec
      allDay: true,
      backgroundColor: '#0f766e',
      extendedProps: { location: 'CUHK-Shenzhen', category: 'Academic' },
    },
    {
      id: 'cuhksz_2026_term2_add_drop',
      title: 'Term 2 Add/Drop Period (CUHK-Shenzhen)',
      start: '2026-01-04',
      end: '2026-01-17', // inclusive 4–16 Jan
      allDay: true,
      backgroundColor: '#0f766e',
      extendedProps: { location: 'CUHK-Shenzhen', category: 'Academic' },
    },
    {
      id: 'cuhksz_2026_term2_begin',
      title: 'Term 2 Begins (CUHK-Shenzhen)',
      start: '2026-01-05',
      end: '2026-01-06',
      allDay: true,
      backgroundColor: '#0f766e',
      extendedProps: { location: 'CUHK-Shenzhen', category: 'Academic' },
    },
    {
      id: 'cuhksz_2026_term2_last_teaching',
      title: 'Term 2 Last Teaching Day (CUHK-Shenzhen)',
      start: '2026-05-08',
      end: '2026-05-09',
      allDay: true,
      backgroundColor: '#0f766e',
      extendedProps: { location: 'CUHK-Shenzhen', category: 'Academic' },
    },
    {
      id: 'cuhksz_2026_term2_exams',
      title: 'Term 2 Examinations (CUHK-Shenzhen)',
      start: '2026-05-09',
      end: '2026-05-17', // inclusive 9–16 May
      allDay: true,
      backgroundColor: '#0f766e',
      extendedProps: { location: 'CUHK-Shenzhen', category: 'Academic' },
    },
    {
      id: 'cuhksz_2026_undergrad_graduation',
      title: '2026 Undergraduate Graduation Ceremony (Tentative, CUHK-Shenzhen)',
      start: '2026-05-17',
      end: '2026-05-18',
      allDay: true,
      backgroundColor: '#0f766e',
      extendedProps: { location: 'CUHK-Shenzhen', category: 'Academic' },
    },
    {
      id: 'cuhksz_2026_summer_add_drop',
      title: 'Summer Term Add/Drop Period (CUHK-Shenzhen)',
      start: '2026-05-30',
      end: '2026-06-06', // inclusive 30–31 May & 1–5 Jun
      allDay: true,
      backgroundColor: '#0f766e',
      extendedProps: { location: 'CUHK-Shenzhen', category: 'Academic' },
    },
    {
      id: 'cuhksz_2026_summer_begin',
      title: 'Summer Term Begins (CUHK-Shenzhen)',
      start: '2026-06-01',
      end: '2026-06-02',
      allDay: true,
      backgroundColor: '#0f766e',
      extendedProps: { location: 'CUHK-Shenzhen', category: 'Academic' },
    },
    {
      id: 'cuhksz_2026_summer_last_teaching',
      title: 'Summer Term Last Teaching Day (CUHK-Shenzhen)',
      start: '2026-07-17',
      end: '2026-07-18',
      allDay: true,
      backgroundColor: '#0f766e',
      extendedProps: { location: 'CUHK-Shenzhen', category: 'Academic' },
    },
    {
      id: 'cuhksz_2026_summer_exams',
      title: 'Summer Term Examinations (CUHK-Shenzhen)',
      start: '2026-07-20',
      end: '2026-07-23', // inclusive 20–22 Jul
      allDay: true,
      backgroundColor: '#0f766e',
      extendedProps: { location: 'CUHK-Shenzhen', category: 'Academic' },
    },
  ];

  const calendarEvents = [
    ...events.map((e) => ({
      id: e._id,
      title: e.title,
      start: e.start,
      end: e.end,
      allDay: e.allDay,
      backgroundColor: e.color,
      extendedProps: { location: e.location, category: e.category },
    })),
    ...staticEvents,
  ];

  return (
    <div style={styles.container} className="calendar-page">
      <div style={styles.quickAddCard} className="calendar-quick-add-card">
        <div style={styles.quickAddHeader} className="calendar-quick-add-header">
          <span style={styles.quickAddTitle} className="calendar-quick-add-title">🐴 Quick Add</span>
          <span style={styles.quickAddHint} className="calendar-quick-add-hint">Single line or multiple lines (newline/semicolon separated)</span>
        </div>
        <NaturalLanguageInput onSubmit={handleNaturalLanguageSubmit} />
      </div>
      <p style={styles.calendarCaption} className="calendar-caption">
        Academic calendar & holidays:{' '}
        <a
          href="https://registry.cuhk.edu.cn/page/277"
          target="_blank"
          rel="noopener noreferrer"
          style={styles.calendarLink}
        >
          CUHK-Shenzhen Registry
        </a>
      </p>
      <div style={styles.calendarWrapper} className="calendar-wrapper">
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
          initialView="timeGridWeek"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek',
          }}
          editable={true}
          selectable={true}
          selectMirror={true}
          dayMaxEvents={true}
          events={calendarEvents}
          dateClick={handleDateClick}
          eventClick={handleEventClick}
          eventDrop={handleEventDrop}
          datesSet={handleDatesSet}
          slotMinTime={slotRange.min}
          slotMaxTime={slotRange.max}
          height="calc(100vh - 220px)"
        />
      </div>
      {modalOpen && (
        <EventModal
          event={selectedEvent}
          selectedDate={selectedDate}
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
          onDelete={handleDelete}
          events={events}
          isGuest={isGuest}
          onGuestSave={handleGuestEventSave}
        />
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    minHeight: 'calc(100vh - 120px)',
  },
  quickAddCard: {
    backgroundColor: 'white',
    borderRadius: 'var(--radius)',
    padding: '20px 24px',
    boxShadow: 'var(--shadow-md)',
    border: '2px solid var(--border)',
    borderTop: '4px solid var(--cny-gold)',
  },
  quickAddHeader: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '12px',
    marginBottom: '14px',
  },
  quickAddTitle: {
    fontSize: '1.1rem',
    fontWeight: 600,
    color: 'var(--cny-red-dark)',
  },
  quickAddHint: {
    fontSize: '0.8rem',
    color: '#92400e',
  },
  calendarCaption: {
    margin: '0 0 4px 0',
    fontSize: '0.8rem',
    color: '#0f766e',
  },
  calendarLink: {
    color: '#0f766e',
    fontWeight: 600,
    textDecoration: 'none',
  },
  calendarWrapper: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 'var(--radius)',
    padding: '20px',
    boxShadow: 'var(--shadow-md)',
    border: '2px solid var(--border)',
    borderLeft: '4px solid var(--cny-red)',
  },
};
