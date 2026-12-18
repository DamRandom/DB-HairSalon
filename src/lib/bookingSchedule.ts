import { buildWhatsAppUrl } from '@/data/salon';

export const SALON_TIMEZONE = 'America/New_York';
export const MIN_LEAD_HOURS = 48;
export const MAX_BOOKING_DAYS_AHEAD = 60;
export const SLOT_INTERVAL_MINUTES = 60;

/**
 * Derived directly from SALON_INFO.hours in src/data/salon.ts:
 * - Lun – Vie (1–5): 9am – 8pm (last start slot 7:00 PM)
 * - Sáb (6): 10am – 6pm (last start slot 5:00 PM)
 * - Dom (0): Cerrado
 */
export interface DaySchedule {
  openHour: number;
  closeHour: number;
}

export const OPERATING_HOURS_BY_WEEKDAY: Record<number, DaySchedule | null> = {
  0: null, // Domingo — Cerrado
  1: { openHour: 9, closeHour: 20 }, // Lunes
  2: { openHour: 9, closeHour: 20 }, // Martes
  3: { openHour: 9, closeHour: 20 }, // Miércoles
  4: { openHour: 9, closeHour: 20 }, // Jueves
  5: { openHour: 9, closeHour: 20 }, // Viernes
  6: { openHour: 10, closeHour: 18 }, // Sábado
};

export interface ZonedDateParts {
  year: number;
  month: number; // 1–12
  day: number; // 1–31
  hour: number; // 0–23
  minute: number; // 0–59
  second: number; // 0–59
}

export interface TimeSlotOption {
  value: string; // "HH:MM" 24h key
  label: string; // "9:00 AM" 12h display
  utcMs: number;
}

export interface BookingMessagePayload {
  customerName: string;
  serviceTitle: string;
  dateKey: string; // "YYYY-MM-DD"
  timeLabel: string; // e.g. "10:00 AM"
  note?: string;
}

const partsFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: SALON_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

const spanishLongDateFormatter = new Intl.DateTimeFormat('es-ES', {
  timeZone: 'UTC',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const spanishShortDateFormatter = new Intl.DateTimeFormat('es-ES', {
  timeZone: 'UTC',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const spanishMonthYearFormatter = new Intl.DateTimeFormat('es-ES', {
  timeZone: 'UTC',
  month: 'long',
  year: 'numeric',
});

export function getZonedParts(date: Date): ZonedDateParts {
  const parts = partsFormatter.formatToParts(date);
  const map: Record<string, number> = {};

  for (const part of parts) {
    if (part.type !== 'literal') {
      map[part.type] = Number(part.value);
    }
  }

  return {
    year: map.year,
    month: map.month,
    day: map.day,
    hour: map.hour === 24 ? 0 : map.hour,
    minute: map.minute,
    second: map.second,
  };
}

/**
 * Converts a wall-clock date/time in America/New_York to its exact UTC epoch ms,
 * handling both standard time (EST) and daylight-saving time (EDT) transitions.
 */
export function zonedWallTimeToUtcMs(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number
): number {
  const targetAsUtc = Date.UTC(year, month - 1, day, hour, minute, 0);

  let guess = targetAsUtc;
  for (let i = 0; i < 2; i += 1) {
    const p = getZonedParts(new Date(guess));
    const zonedAsUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, 0);
    const diff = zonedAsUtc - targetAsUtc;
    if (diff === 0) break;
    guess -= diff;
  }

  return guess;
}

export function toDateKey(year: number, month: number, day: number): string {
  const y = String(year).padStart(4, '0');
  const m = String(month).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(dateKey: string): {
  year: number;
  month: number;
  day: number;
} {
  const [year, month, day] = dateKey.split('-').map(Number);
  return { year, month, day };
}

/**
 * Returns 0 (Sunday) through 6 (Saturday) for a calendar date YYYY-MM-DD.
 */
export function getWeekdayForDateKey(dateKey: string): number {
  const { year, month, day } = parseDateKey(dateKey);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const { year, month, day } = parseDateKey(dateKey);
  const dt = new Date(Date.UTC(year, month - 1, day + deltaDays));
  return toDateKey(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

export function getMinEligibleUtcMs(now: Date = new Date()): number {
  return now.getTime() + MIN_LEAD_HOURS * 60 * 60 * 1000;
}

export function formatTime12h(hour24: number, minute: number): string {
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const minStr = String(minute).padStart(2, '0');
  return `${hour12}:${minStr} ${period}`;
}

/**
 * Generates suggested appointment start times for a given salon calendar date,
 * filtering strictly to:
 *  1) Operating days & hours (last start time is 1 hour before close)
 *  2) Exact >= 48 hours after `now` in America/New_York
 */
export function getAvailableTimeSlots(
  dateKey: string,
  now: Date = new Date()
): TimeSlotOption[] {
  const weekday = getWeekdayForDateKey(dateKey);
  const schedule = OPERATING_HOURS_BY_WEEKDAY[weekday];
  if (!schedule) return [];

  const { year, month, day } = parseDateKey(dateKey);
  const minUtcMs = getMinEligibleUtcMs(now);
  const slots: TimeSlotOption[] = [];

  const openMinutes = schedule.openHour * 60;
  const lastStartMinutes = schedule.closeHour * 60 - SLOT_INTERVAL_MINUTES;

  for (
    let totalMinutes = openMinutes;
    totalMinutes <= lastStartMinutes;
    totalMinutes += SLOT_INTERVAL_MINUTES
  ) {
    const hour = Math.floor(totalMinutes / 60);
    const minute = totalMinutes % 60;
    const slotUtcMs = zonedWallTimeToUtcMs(year, month, day, hour, minute);

    if (slotUtcMs >= minUtcMs) {
      slots.push({
        value: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
        label: formatTime12h(hour, minute),
        utcMs: slotUtcMs,
      });
    }
  }

  return slots;
}

export function getTodayDateKeyInSalonTz(now: Date = new Date()): string {
  const p = getZonedParts(now);
  return toDateKey(p.year, p.month, p.day);
}

export function getMaxBookableDateKey(now: Date = new Date()): string {
  return addDaysToDateKey(getTodayDateKeyInSalonTz(now), MAX_BOOKING_DAYS_AHEAD);
}

/**
 * Returns true if the given YYYY-MM-DD date is within the booking window,
 * falls on an operating day, and has at least one slot >= 48 hours from `now`.
 */
export function isDateSelectable(
  dateKey: string,
  now: Date = new Date()
): boolean {
  const todayKey = getTodayDateKeyInSalonTz(now);
  const maxKey = getMaxBookableDateKey(now);

  if (dateKey < todayKey || dateKey > maxKey) {
    return false;
  }

  return getAvailableTimeSlots(dateKey, now).length > 0;
}

/**
 * Finds the earliest selectable YYYY-MM-DD date from `now`.
 */
export function getFirstSelectableDateKey(
  now: Date = new Date()
): string | null {
  const todayKey = getTodayDateKeyInSalonTz(now);
  for (let offset = 0; offset <= MAX_BOOKING_DAYS_AHEAD; offset += 1) {
    const candidate = addDaysToDateKey(todayKey, offset);
    if (isDateSelectable(candidate, now)) {
      return candidate;
    }
  }
  return null;
}

function capitalize(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function formatDateForMessage(dateKey: string): string {
  const { year, month, day } = parseDateKey(dateKey);
  const formatted = spanishLongDateFormatter.format(
    new Date(Date.UTC(year, month - 1, day))
  );
  return capitalize(formatted);
}

export function formatDateForInput(dateKey: string): string {
  const { year, month, day } = parseDateKey(dateKey);
  const formatted = spanishShortDateFormatter.format(
    new Date(Date.UTC(year, month - 1, day))
  );
  return capitalize(formatted);
}

export function formatMonthYear(year: number, month: number): string {
  const formatted = spanishMonthYearFormatter.format(
    new Date(Date.UTC(year, month - 1, 1))
  );
  return capitalize(formatted);
}

/**
 * Builds the exact required Spanish WhatsApp appointment request message.
 */
export function buildBookingWhatsAppMessage(
  payload: BookingMessagePayload
): string {
  const trimmedName = payload.customerName.trim();
  const trimmedNote = payload.note?.trim() ?? '';
  const formattedDate = formatDateForMessage(payload.dateKey);

  const lines = [
    'Hola, quisiera consultar disponibilidad para una cita:',
    '',
    `*Nombre:* ${trimmedName}`,
    `*Servicio:* ${payload.serviceTitle}`,
    `*Fecha:* ${formattedDate}`,
    `*Hora:* ${payload.timeLabel}`,
    '',
    '¿Sería posible reservar este turno? Quedo pendiente de confirmación. ¡Gracias!',
  ];

  if (trimmedNote) {
    lines.push('', `*Nota:* ${trimmedNote}`);
  }

  return lines.join('\n');
}

export function buildBookingWhatsAppUrl(
  payload: BookingMessagePayload
): string {
  return buildWhatsAppUrl(buildBookingWhatsAppMessage(payload));
}
