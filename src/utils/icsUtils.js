import {
  parseLocalDate,
  getDaysRemaining,
  formatDateDisplay
} from './dateUtils.js';

/**
 * Escapes special characters for iCalendar TEXT property values according to RFC 5545:
 * - Backslash (\) -> \\
 * - Semicolon (;) -> \;
 * - Comma (,) -> \,
 * - Line breaks (\r\n, \r, \n) -> \n (literal backslash + n)
 *
 * @param {string} text
 * @returns {string} Escaped text
 */
export function escapeICSText(text) {
  if (!text || typeof text !== 'string') return '';
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n');
}

/**
 * Folds a single iCalendar line to no more than 75 bytes/octets per RFC 5545 section 3.1.
 * Inserts CRLF followed by a single space character ("\r\n ").
 *
 * @param {string} line - Single unfolded iCalendar line
 * @returns {string} Folded line with \r\n
 */
export function foldICSLine(line) {
  if (!line || line.length <= 75) {
    return line;
  }

  const chunks = [];
  let remaining = line;

  // First chunk is at most 75 chars
  chunks.push(remaining.slice(0, 75));
  remaining = remaining.slice(75);

  // Subsequent continuation lines begin with a space, so payload is 74 chars
  while (remaining.length > 0) {
    chunks.push(' ' + remaining.slice(0, 74));
    remaining = remaining.slice(74);
  }

  return chunks.join('\r\n');
}

/**
 * Converts a "YYYY-MM-DD" local date string into:
 * - startDate: "YYYYMMDD"
 * - endDate: "YYYYMMDD" (the next day, since DTEND in all-day events is exclusive per RFC 5545)
 *
 * @param {string} dateString - Format "YYYY-MM-DD"
 * @returns {{ startDate: string, endDate: string } | null}
 */
export function getICSDateRange(dateString) {
  const dateObj = parseLocalDate(dateString);
  if (!dateObj) return null;

  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  const startDate = `${y}${m}${d}`;

  // Next day for exclusive DTEND
  const nextDay = new Date(dateObj);
  nextDay.setDate(nextDay.getDate() + 1);
  const nextY = nextDay.getFullYear();
  const nextM = String(nextDay.getMonth() + 1).padStart(2, '0');
  const nextD = String(nextDay.getDate()).padStart(2, '0');
  const endDate = `${nextY}${nextM}${nextD}`;

  return { startDate, endDate };
}

/**
 * Formats a JavaScript Date object into an iCalendar UTC timestamp: "YYYYMMDDTHHMMSSZ".
 *
 * @param {Date} [date=new Date()]
 * @returns {string}
 */
export function formatICSTimestamp(date = new Date()) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  const h = String(date.getUTCHours()).padStart(2, '0');
  const min = String(date.getUTCMinutes()).padStart(2, '0');
  const s = String(date.getUTCSeconds()).padStart(2, '0');
  return `${y}${m}${d}T${h}${min}${s}Z`;
}

/**
 * Generates an iCalendar VEVENT block for a single inventory item.
 * Adds up to three reminder VALARMs if their trigger time has not already passed:
 * 1. 7 days before expiry (-P7D) if daysRemaining >= 7
 * 2. 1 day before expiry (-P1D) if daysRemaining >= 1
 * 3. On the day of expiry (9:00 AM, PT9H) if daysRemaining >= 0
 *
 * @param {object} item - Inventory item
 * @param {string} [dtStamp] - Current UTC timestamp
 * @returns {string|null} VEVENT string, or null if date is invalid
 */
export function generateICSItemEvent(item, dtStamp) {
  if (!item || !item.expiryDate) return null;

  const dateRange = getICSDateRange(item.expiryDate);
  if (!dateRange) return null;

  const timestamp = dtStamp || formatICSTimestamp();
  const uid = `lastcall-${item.id || Date.now()}@lastcall.app`;
  const daysRemaining = getDaysRemaining(item.expiryDate);

  // Build clean human-readable description
  const descriptionParts = [
    `Item: ${item.name}`,
    `Category: ${item.category}`,
    `Expiration Date: ${formatDateDisplay(item.expiryDate)}`
  ];
  if (item.openedDate) {
    descriptionParts.push(`Opened Date: ${formatDateDisplay(item.openedDate)}`);
  }
  if (item.notes && item.notes.trim()) {
    descriptionParts.push(`Notes: ${item.notes.trim()}`);
  }
  descriptionParts.push('\nExported from LastCall — Use It Before You Lose It');
  descriptionParts.push('https://github.com/nashwakhairunnisa/LastCall');

  const summary = `Expiration: ${item.name}`;
  const description = descriptionParts.join('\n');

  const lines = [
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${timestamp}`,
    `DTSTART;VALUE=DATE:${dateRange.startDate}`,
    `DTEND;VALUE=DATE:${dateRange.endDate}`,
    `SUMMARY:${escapeICSText(summary)}`,
    `DESCRIPTION:${escapeICSText(description)}`,
    'STATUS:CONFIRMED',
    // TRANSP:TRANSPARENT prevents all-day reminder events from marking user calendar as "Busy"
    'TRANSP:TRANSPARENT'
  ];

  // Add VALARMs only if their scheduled trigger time has not already passed
  if (daysRemaining !== null && daysRemaining >= 0) {
    // 1. 7 days before expiration reminder
    if (daysRemaining >= 7) {
      lines.push('BEGIN:VALARM');
      lines.push('ACTION:DISPLAY');
      lines.push(`DESCRIPTION:${escapeICSText(`Reminder: ${item.name} expires in 7 days!`)}`);
      lines.push('TRIGGER:-P7D');
      lines.push('END:VALARM');
    }

    // 2. 1 day before expiration reminder
    if (daysRemaining >= 1) {
      lines.push('BEGIN:VALARM');
      lines.push('ACTION:DISPLAY');
      lines.push(`DESCRIPTION:${escapeICSText(`Reminder: ${item.name} expires tomorrow!`)}`);
      lines.push('TRIGGER:-P1D');
      lines.push('END:VALARM');
    }

    // 3. On the day of expiration reminder (at 9:00 AM local start time)
    lines.push('BEGIN:VALARM');
    lines.push('ACTION:DISPLAY');
    lines.push(`DESCRIPTION:${escapeICSText(`LastCall Alert: ${item.name} expires today!`)}`);
    lines.push('TRIGGER;RELATED=START:PT9H');
    lines.push('END:VALARM');
  }

  lines.push('END:VEVENT');

  return lines.map(foldICSLine).join('\r\n');
}

/**
 * Generates a full RFC 5545 compliant VCALENDAR document from an array of inventory items.
 * Filters out items that are already expired when generating a bulk export.
 *
 * @param {Array<object>} items - List of inventory items
 * @param {string} [calendarName='LastCall Expirations']
 * @returns {{ icsContent: string, exportedCount: number }}
 */
export function generateCalendarICS(items = [], calendarName = 'LastCall Expirations') {
  const dtStamp = formatICSTimestamp();

  // Filter out items that are already expired for bulk calendar export
  const activeItems = items.filter((item) => {
    const days = getDaysRemaining(item.expiryDate);
    return days !== null && days >= 0;
  });

  const eventBlocks = [];
  for (const item of activeItems) {
    const event = generateICSItemEvent(item, dtStamp);
    if (event) {
      eventBlocks.push(event);
    }
  }

  const headerLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//LastCall//Personal Expiration Tracker//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeICSText(calendarName)}`,
    'X-WR-TIMEZONE:UTC'
  ].map(foldICSLine);

  const footerLines = ['END:VCALENDAR'];

  const allLines = [
    headerLines.join('\r\n'),
    eventBlocks.join('\r\n'),
    footerLines.join('\r\n')
  ].filter(Boolean);

  return {
    icsContent: allLines.join('\r\n') + '\r\n',
    exportedCount: eventBlocks.length
  };
}

/**
 * Triggers a browser client-side download of a .ics file using Blob and ObjectURL.
 *
 * @param {string} filename - e.g. "lastcall-calendar.ics"
 * @param {string} icsContent - Raw iCalendar string
 * @returns {boolean} True if download was initiated
 */
export function downloadICSFile(filename, icsContent) {
  if (typeof window === 'undefined' || !window.document) {
    return false;
  }

  try {
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();

    // Clean up DOM and memory
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    return true;
  } catch (error) {
    console.error('LastCall: Failed to download ICS file:', error);
    return false;
  }
}

/**
 * Exports a single inventory item to a .ics file.
 * Includes reminders if not yet expired.
 *
 * @param {object} item - Item to export
 * @returns {{ success: boolean, filename: string, error?: string }}
 */
export function exportSingleItemToICS(item) {
  if (!item || !item.name) {
    return { success: false, filename: '', error: 'Item data is invalid.' };
  }

  const dtStamp = formatICSTimestamp();
  const event = generateICSItemEvent(item, dtStamp);
  if (!event) {
    return { success: false, filename: '', error: 'Could not generate calendar event for item.' };
  }

  const safeSlug = item.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 30) || 'item';

  const filename = `lastcall-${safeSlug}.ics`;

  const headerLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//LastCall//Personal Expiration Tracker//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeICSText(`Expiration: ${item.name}`)}`
  ].map(foldICSLine);

  const fullContent = [
    headerLines.join('\r\n'),
    event,
    'END:VCALENDAR\r\n'
  ].join('\r\n');

  const downloaded = downloadICSFile(filename, fullContent);
  if (!downloaded) {
    return { success: false, filename, error: 'Browser download failed.' };
  }

  return { success: true, filename };
}

/**
 * Exports all active (non-expired) items in inventory to "lastcall-calendar.ics".
 *
 * @param {Array<object>} items - Full inventory items array
 * @returns {{ success: boolean, count: number, filename: string, error?: string }}
 */
export function exportAllItemsToICS(items = []) {
  if (!items || items.length === 0) {
    return {
      success: false,
      count: 0,
      filename: 'lastcall-calendar.ics',
      error: 'Inventory is empty. There are no items to export.'
    };
  }

  const { icsContent, exportedCount } = generateCalendarICS(items, 'LastCall Expirations');

  if (exportedCount === 0) {
    return {
      success: false,
      count: 0,
      filename: 'lastcall-calendar.ics',
      error: 'All items in your inventory have already expired. Only active items can be exported.'
    };
  }

  const filename = 'lastcall-calendar.ics';
  const downloaded = downloadICSFile(filename, icsContent);

  if (!downloaded) {
    return {
      success: false,
      count: exportedCount,
      filename,
      error: 'Browser download could not be initiated.'
    };
  }

  return {
    success: true,
    count: exportedCount,
    filename
  };
}
