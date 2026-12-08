const dateFormat = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg', year: 'numeric', month: '2-digit', day: '2-digit' });
const timeFormat = new Intl.DateTimeFormat('en-ZA', { timeZone: 'Africa/Johannesburg', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

export function johannesburgToday(now = new Date()): string {
  const parts = dateFormat.formatToParts(now);
  return ['year', 'month', 'day'].map(type => parts.find(part => part.type === type)?.value ?? '').join('-');
}

export function formatVisitTime(timestamp: string): string {
  return timeFormat.format(new Date(timestamp));
}

export function validDay(day: string): boolean {
  if (!/^20[0-9]{2}-[0-9]{2}-[0-9]{2}$/.test(day)) return false;
  const date = new Date(day + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === day;
}

export function bookingTimestamp(day: string, time: string): string {
  if (!validDay(day) || !/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(time)) throw new Error('Invalid appointment date or time');
  return day + 'T' + time + ':00+02:00';
}
