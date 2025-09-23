import { format, parseISO, isValid } from 'date-fns';

/**
 * Format a date string or Date object for display
 */
export function formatDate(date: string | Date, formatString: string = 'MMM d, yyyy'): string {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) {
      return 'Invalid date';
    }
    return format(dateObj, formatString);
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Invalid date';
  }
}

/**
 * Format a time string or Date object for display
 */
export function formatTime(time: string | Date, formatString: string = 'h:mm a'): string {
  try {
    const dateObj = typeof time === 'string' ? parseISO(time) : time;
    if (!isValid(dateObj)) {
      return 'Invalid time';
    }
    return format(dateObj, formatString);
  } catch (error) {
    console.error('Error formatting time:', error);
    return 'Invalid time';
  }
}

/**
 * Format currency values
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Combine local date and time into UTC ISO string
 * Used for converting form inputs to database timestamps
 */
export function combineLocalDateAndTimeToUTC(dateStr: string, timeStr: string): string {
  try {
    // Create date object from local date and time
    const localDateTime = new Date(`${dateStr}T${timeStr}`);
    
    if (!isValid(localDateTime)) {
      throw new Error('Invalid date or time');
    }
    
    // Convert to UTC ISO string for database storage
    return localDateTime.toISOString();
  } catch (error) {
    console.error('Error combining date and time:', error);
    throw new Error('Invalid date or time format');
  }
}

/**
 * Convert UTC timestamp to local date string (YYYY-MM-DD format for date inputs)
 */
export function utcToLocalDate(utcTimestamp: string): string {
  try {
    const date = parseISO(utcTimestamp);
    if (!isValid(date)) {
      throw new Error('Invalid timestamp');
    }
    
    // Convert to local date string for form inputs
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  } catch (error) {
    console.error('Error converting UTC to local date:', error);
    return '';
  }
}

/**
 * Convert UTC timestamp to local time string (HH:MM format for time inputs)
 */
export function utcToLocalTime(utcTimestamp: string): string {
  try {
    const date = parseISO(utcTimestamp);
    if (!isValid(date)) {
      throw new Error('Invalid timestamp');
    }
    
    // Convert to local time string for form inputs
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${hours}:${minutes}`;
  } catch (error) {
    console.error('Error converting UTC to local time:', error);
    return '';
  }
}

/**
 * Format booking time range for display
 */
export function formatBookingTimeRange(startTs: string, endTs: string): string {
  try {
    const start = parseISO(startTs);
    const end = parseISO(endTs);
    
    if (!isValid(start) || !isValid(end)) {
      return 'Invalid time range';
    }
    
    const startTime = formatTime(start);
    const endTime = formatTime(end);
    
    return `${startTime} - ${endTime}`;
  } catch (error) {
    console.error('Error formatting booking time range:', error);
    return 'Invalid time range';
  }
}
