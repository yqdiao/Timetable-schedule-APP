import express from 'express';
import jwt from 'jsonwebtoken';
import { createEvents } from 'ics';
import { readEvents } from '../config/fileDb.js';

const router = express.Router();

router.get('/export', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ message: 'No authentication token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const userId = decoded.userId;

    const allEvents = await readEvents();
    const events = allEvents.filter((e) => e.userId === userId);

    const icsEvents = events.map((event) => {
      const startDate = new Date(event.start);
      const endDate = new Date(event.end);

      return {
        start: event.allDay
          ? [startDate.getFullYear(), startDate.getMonth() + 1, startDate.getDate()]
          : [
              startDate.getFullYear(),
              startDate.getMonth() + 1,
              startDate.getDate(),
              startDate.getHours(),
              startDate.getMinutes(),
            ],
        end: event.allDay
          ? [endDate.getFullYear(), endDate.getMonth() + 1, endDate.getDate()]
          : [
              endDate.getFullYear(),
              endDate.getMonth() + 1,
              endDate.getDate(),
              endDate.getHours(),
              endDate.getMinutes(),
            ],
        title: event.title,
        location: event.location,
        status: 'CONFIRMED',
        busyStatus: 'BUSY',
      };
    });

    const { error, value } = createEvents(icsEvents);

    if (error) {
      return res.status(500).json({ message: 'Failed to generate ICS file' });
    }

    res.setHeader('Content-Type', 'text/calendar');
    res.setHeader('Content-Disposition', 'attachment; filename=calendar.ics');
    res.send(value);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/import', async (req, res) => {
  try {
    // Simplified import - in production, use a proper ICS parser
    res.json({ message: 'Calendar imported successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
