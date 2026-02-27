import { useState, useEffect } from 'react';
import { eventsAPI } from '../api';
import { Event as EventType } from '../types';

interface Props {
  event: EventType | null;
  selectedDate: Date | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  onDelete: () => void;
  events?: EventType[];
  isGuest?: boolean;
  onGuestSave?: (eventData: any) => void;
}

export default function EventModal({ event, selectedDate, isOpen, onClose, onSave, onDelete, events: _events, isGuest, onGuestSave }: Props) {
  const [formData, setFormData] = useState({
    title: '',
    start: '',
    end: '',
    allDay: false,
    location: '',
    category: 'General',
    color: '#3174ad',
    recurrence: { type: 'none' } as any,
    reminder: { minutes: 0 } as any,
  });

  const categories = [
    { name: 'General', color: '#3174ad' },
    { name: 'Work', color: '#dc3545' },
    { name: 'Personal', color: '#28a745' },
    { name: 'Study', color: '#ffc107' },
    { name: 'Meeting', color: '#6f42c1' },
  ];

  useEffect(() => {
    if (event) {
      setFormData({
        title: event.title,
        start: new Date(event.start).toISOString().slice(0, 16),
        end: new Date(event.end).toISOString().slice(0, 16),
        allDay: event.allDay,
        location: event.location || '',
        category: event.category,
        color: event.color,
        recurrence: event.recurrence || { type: 'none' },
        reminder: event.reminder || { minutes: 0 },
      });
    } else if (selectedDate) {
      const start = new Date(selectedDate);
      start.setHours(9, 0, 0, 0);
      const end = new Date(selectedDate);
      end.setHours(10, 0, 0, 0);
      setFormData({
        title: '',
        start: start.toISOString().slice(0, 16),
        end: end.toISOString().slice(0, 16),
        allDay: false,
        location: '',
        category: 'General',
        color: '#3174ad',
        recurrence: { type: 'none' },
        reminder: { minutes: 0 },
      });
    }
  }, [event, selectedDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isGuest && onGuestSave) {
      const newEvent: EventType = {
        _id: event ? event._id : 'guest_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        ...formData,
      } as EventType;
      onGuestSave(newEvent);
      onSave();
      return;
    }

    try {
      if (event) {
        await eventsAPI.updateEvent(event._id, formData);
      } else {
        await eventsAPI.createEvent(formData);
      }
      onSave();
    } catch (err) {
      if (import.meta.env.DEV) console.error('Failed to save event:', err);
    }
  };

  if (!isOpen) return null;

  return (
    <div style={styles.overlay} className="event-modal-overlay">
      <div style={styles.modal} className="event-modal-box">
        <h2>{event ? 'Edit Event' : 'New Event'}</h2>
        <form onSubmit={handleSubmit}>
          <div style={styles.formGroup} className="form-group">
            <label>Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              style={styles.input}
            />
          </div>
          <div style={styles.formGroup} className="form-group">
            <label>
              <input
                type="checkbox"
                checked={formData.allDay}
                onChange={(e) => setFormData({ ...formData, allDay: e.target.checked })}
              />
              All day
            </label>
          </div>
          {!formData.allDay && (
            <>
              <div style={styles.formGroup} className="form-group">
                <label>Start</label>
                <input
                  type="datetime-local"
                  value={formData.start}
                  onChange={(e) => setFormData({ ...formData, start: e.target.value })}
                  required
                  style={styles.input}
                />
              </div>
              <div style={styles.formGroup} className="form-group">
                <label>End</label>
                <input
                  type="datetime-local"
                  value={formData.end}
                  onChange={(e) => setFormData({ ...formData, end: e.target.value })}
                  required
                  style={styles.input}
                />
              </div>
            </>
          )}
          <div style={styles.formGroup} className="form-group">
            <label>Location</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              style={styles.input}
            />
          </div>
          <div style={styles.formGroup} className="form-group">
            <label>Category</label>
            <select
              value={formData.category}
              onChange={(e) => {
                const cat = categories.find((c) => c.name === e.target.value);
                setFormData({ ...formData, category: e.target.value, color: cat?.color || '#3174ad' });
              }}
              style={styles.input}
            >
              {categories.map((cat) => (
                <option key={cat.name} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div style={styles.formGroup} className="form-group">
            <label>Recurrence</label>
            <select
              value={formData.recurrence.type}
              onChange={(e) =>
                setFormData({ ...formData, recurrence: { type: e.target.value } })
              }
              style={styles.input}
            >
              <option value="none">No recurrence</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
          <div style={styles.formGroup} className="form-group">
            <label>Reminder</label>
            <select
              value={formData.reminder.minutes}
              onChange={(e) => setFormData({ ...formData, reminder: { minutes: parseInt(e.target.value) } })}
              style={styles.input}
            >
              <option value="0">No reminder</option>
              <option value="5">5 minutes before</option>
              <option value="15">15 minutes before</option>
              <option value="30">30 minutes before</option>
              <option value="60">1 hour before</option>
              <option value="1440">1 day before</option>
            </select>
          </div>
          <div style={styles.buttons}>
            <button type="button" onClick={onClose} style={{ ...styles.button, backgroundColor: '#6c757d' }}>
              Cancel
            </button>
            {event && (
              <button type="button" onClick={onDelete} style={{ ...styles.button, backgroundColor: '#dc3545' }}>
                Delete
              </button>
            )}
            <button type="submit" style={styles.button}>
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: 'white',
    padding: '1.75rem 2rem',
    borderRadius: 'var(--radius)',
    width: '100%',
    maxWidth: '500px',
    maxHeight: '85vh',
    overflowY: 'auto',
    boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
  },
  formGroup: {
    marginBottom: '1rem',
  },
  input: {
    width: '100%',
  },
  buttons: {
    display: 'flex',
    gap: '10px',
    marginTop: '1.5rem',
  },
  button: {
    flex: 1,
  },
};
