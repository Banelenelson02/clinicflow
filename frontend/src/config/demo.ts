import { johannesburgToday, validDay } from '../utils/dates';

export const demoReadOnly = import.meta.env.VITE_DEMO_READ_ONLY === 'true';

export function initialWorkspaceDay() {
  const configured = import.meta.env.VITE_DEMO_DATE;
  return demoReadOnly && typeof configured === 'string' && validDay(configured) ? configured : johannesburgToday();
}
