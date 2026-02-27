export interface ParsedEvent {
  title: string;
  date?: Date;
  startTime?: string;
  endTime?: string;
  allDay?: boolean;
}

const MONTH_NAMES = ['january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december'];

const devLog = (...args: unknown[]) => {
  if (typeof import.meta !== 'undefined' && import.meta.env?.DEV) console.log(...args);
};

export function parseNaturalLanguage(input: string): ParsedEvent | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  devLog('🔍 Parsing:', trimmed);

  const result: ParsedEvent = { title: trimmed };

  // Extract time range: HH:MM-HH:MM
  const timeRangeMatch = /(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/.exec(trimmed);
  if (timeRangeMatch) {
    const startHour = parseInt(timeRangeMatch[1]);
    const startMin = parseInt(timeRangeMatch[2]);
    const endHour = parseInt(timeRangeMatch[3]);
    const endMin = parseInt(timeRangeMatch[4]);

    result.startTime = `${startHour.toString().padStart(2, '0')}:${startMin.toString().padStart(2, '0')}`;
    result.endTime = `${endHour.toString().padStart(2, '0')}:${endMin.toString().padStart(2, '0')}`;
    result.title = trimmed.replace(timeRangeMatch[0], '').replace(/,\s*/, '').trim();

    devLog('⏰ Time range found:', result.startTime, '-', result.endTime);

    // Try to extract date from remaining text
    const dateFromTitle = extractDate(result.title);
    if (dateFromTitle) {
      result.date = dateFromTitle;
      result.title = cleanTitle(result.title);
      devLog('📅 Date found:', result.date.toDateString());
    }
    devLog('📝 Result:', result);
    return result;
  }

  // Extract single time: HH:MM
  const singleTimeMatch = /(?:at\s+)?(\d{1,2}):(\d{2})/.exec(trimmed);
  if (singleTimeMatch) {
    const hour = parseInt(singleTimeMatch[1]);
    const minute = parseInt(singleTimeMatch[2]);

    result.startTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    result.endTime = `${(hour + 1).toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    result.title = trimmed.replace(singleTimeMatch[0], '').replace(/,\s*/, '').trim();

    devLog('⏰ Single time found:', result.startTime, '-', result.endTime);

    // Try to extract date from remaining text
    const dateFromTitle2 = extractDate(result.title);
    if (dateFromTitle2) {
      result.date = dateFromTitle2;
      result.title = cleanTitle(result.title);
      devLog('📅 Date found:', result.date.toDateString());
    }
    devLog('📝 Result:', result);
    return result;
  }

  // Extract date only
  const dateMatch = extractDate(trimmed);
  if (dateMatch) {
    result.date = dateMatch;
    result.title = cleanTitle(trimmed);
    result.allDay = true;
    devLog('📅 Date only (all-day):', dateMatch.toDateString());
    devLog('📝 Result:', result);
    return result;
  }

  // No date/time found - all-day event for today
  result.allDay = true;
  result.date = new Date();
  devLog('🎯 Default (today all-day):', result.date.toDateString());
  devLog('📝 Result:', result);
  return result;
}

// Helper function to extract date from string
function extractDate(text: string): Date | null {
  const trimmed = text.trim();

  // Try YYYY-MM-DD format
  const isoMatch = /(\d{4})-(\d{1,2})-(\d{1,2})/.exec(trimmed);
  if (isoMatch) {
    const year = parseInt(isoMatch[1]);
    const month = parseInt(isoMatch[2]) - 1;
    const day = parseInt(isoMatch[3]);
    const date = new Date(year, month, day);
    if (!isNaN(date.getTime())) {
      return date;
    }
  }

  // Try MM/DD/YYYY or MM/DD format
  const slashMatch = /(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?/.exec(trimmed);
  if (slashMatch) {
    const month = parseInt(slashMatch[1]) - 1;
    const day = parseInt(slashMatch[2]);
    const year = slashMatch[3] ? parseInt(slashMatch[3]) : new Date().getFullYear();
    const date = new Date(year, month, day);
    if (!isNaN(date.getTime())) {
      return date;
    }
  }

  // Try Month Day, Year (e.g., "March 6,2026") - use real month names so "Review May 20" matches "May 20" not "Review 20"
  const monthNamesPattern = MONTH_NAMES.join('|');
  const monthDayYearRe = new RegExp(`\\b(${monthNamesPattern})\\s+(\\d{1,2}),\\s*(\\d{4})`, 'gi');
  const monthDayYearMatch = monthDayYearRe.exec(trimmed);
  if (monthDayYearMatch) {
    const date = parseMonthDayYear(monthDayYearMatch[1], parseInt(monthDayYearMatch[2]), parseInt(monthDayYearMatch[3]));
    if (date) return date;
  }

  // Try Month Day (e.g., "March 6" or "May 20" in "Review May 20") - only match real month names
  const monthDayRe = new RegExp(`\\b(${monthNamesPattern})\\s+(\\d{1,2})\\b`, 'gi');
  const monthDayMatch = monthDayRe.exec(trimmed);
  if (monthDayMatch) {
    const date = parseMonthDayYear(monthDayMatch[1], parseInt(monthDayMatch[2]), new Date().getFullYear());
    if (date) return date;
  }

  return null;
}

// Helper function to parse month name with day and year
function parseMonthDayYear(monthName: string, day: number, year: number): Date | null {
  const monthIndex = MONTH_NAMES.findIndex(m => m.toLowerCase() === monthName.toLowerCase());
  if (monthIndex === -1) return null;

  const date = new Date(year, monthIndex, day);
  if (!isNaN(date.getTime())) {
    return date;
  }

  return null;
}

// Helper function to clean title by removing date patterns (only real month names)
function cleanTitle(text: string): string {
  let cleaned = text.trim();

  // Remove date patterns - most specific patterns first
  // YYYY-MM-DD format
  cleaned = cleaned.replace(/\d{4}-\d{1,2}-\d{1,2}\b/, '');

  // MM/DD/YYYY or MM/DD format
  cleaned = cleaned.replace(/\b\d{1,2}\/\d{1,2}(?:\/\d{4})?\b/, '');

  // Month Day, Year format (e.g., "March 6, 2026") - only real month names
  const monthNamesPattern = MONTH_NAMES.join('|');
  cleaned = cleaned.replace(new RegExp(`\\b(${monthNamesPattern})\\s+\\d{1,2},\\s*\\d{4}\\b`, 'gi'), '');

  // Month Day format (e.g., "March 6" or "April 15") - only real month names to avoid removing "Meeting 15"
  cleaned = cleaned.replace(new RegExp(`(?:^|,\\s*)(${monthNamesPattern})\\s+\\d{1,2}\\b`, 'gi'), '');

  // Remove trailing commas and spaces
  cleaned = cleaned.replace(/^,?\s*/, '').replace(/,\s*$/, '');

  return cleaned.trim();
}

/** Split by newline or semicolon, parse each line, return all successful parses. */
export function parseNaturalLanguageMultiple(input: string): ParsedEvent[] {
  const trimmed = input.trim();
  if (!trimmed) return [];

  const lines = trimmed.split(/[\n;]+/).map((s) => s.trim()).filter(Boolean);
  if (lines.length === 0) return [];

  const results: ParsedEvent[] = [];
  for (const line of lines) {
    const parsed = parseNaturalLanguage(line);
    if (parsed) results.push(parsed);
  }
  return results;
}
