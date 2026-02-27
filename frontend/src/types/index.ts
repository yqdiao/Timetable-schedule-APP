export interface User {
  id: string;
  email: string;
}

export interface Event {
  _id: string;
  title: string;
  start: Date | string;
  end: Date | string;
  allDay: boolean;
  location?: string;
  category: string;
  color: string;
  recurrence?: Recurrence;
  reminder?: Reminder;
  userId: string;
}

export interface Recurrence {
  type: 'daily' | 'weekly' | 'monthly' | 'yearly';
  endDate?: Date | string;
}

export interface Reminder {
  minutes: number;
}
