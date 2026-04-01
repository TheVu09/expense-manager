import { AppError } from '../middleware/errorHandler.js';

/**
 * Ensure YYYY-MM-DD belongs to the given calendar month.
 */
export function assertDateInMonth(calendarDate, year, month) {
  const m = String(month).padStart(2, '0');
  const prefix = `${year}-${m}-`;
  if (!calendarDate || typeof calendarDate !== 'string' || !calendarDate.startsWith(prefix)) {
    throw new AppError('calendar_date must fall within the specified year and month', 400);
  }
}
