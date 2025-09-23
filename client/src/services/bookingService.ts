import { supabase } from '../lib/supabase';
import type { Booking, CreateBookingData } from '../lib/supabase';

/**
 * Check if a time slot is available for booking
 * Uses server-side RPC function for authoritative availability check
 */
export async function checkAvailability(
  studioId: string, 
  startTs: string, 
  endTs: string
): Promise<{ available: boolean; message?: string }> {
  try {
    const { data, error } = await supabase
      .rpc('is_studio_available', {
        p_studio: studioId,
        p_start: startTs,
        p_end: endTs
      });

    if (error) {
      console.error('Error checking availability:', error);
      return { 
        available: false, 
        message: `Error checking availability: ${error.message}` 
      };
    }

    return { 
      available: data === true,
      message: data === true ? 'Time slot is available!' : 'Selected time slot is already booked. Please choose another time.'
    };
  } catch (error) {
    console.error('Error in checkAvailability:', error);
    return { 
      available: false, 
      message: 'Error checking availability. Please try again.' 
    };
  }
}

/**
 * Create a new booking (available to anonymous users)
 */
export async function createBooking(bookingData: CreateBookingData): Promise<{
  success: boolean;
  booking?: Booking;
  message: string;
}> {
  try {
    // First check availability
    const availability = await checkAvailability(
      bookingData.studio_id,
      bookingData.start_ts,
      bookingData.end_ts
    );

    if (!availability.available) {
      return {
        success: false,
        message: availability.message || 'Time slot is not available'
      };
    }

    // Create the booking
    const { data, error } = await supabase
      .from('bookings')
      .insert([bookingData])
      .select()
      .single();

    if (error) {
      console.error('Error creating booking:', error);
      
      // Handle specific database errors
      if (error.code === '23503') {
        return {
          success: false,
          message: 'Invalid studio ID. Please try again.'
        };
      }
      
      return {
        success: false,
        message: `Failed to create booking: ${error.message}`
      };
    }

    return {
      success: true,
      booking: data,
      message: 'Booking confirmed successfully!'
    };
  } catch (error) {
    console.error('Error in createBooking:', error);
    return {
      success: false,
      message: 'An unexpected error occurred. Please try again.'
    };
  }
}

/**
 * Get bookings for studios owned by the current user
 */
export async function getOwnerBookings(): Promise<{
  success: boolean;
  bookings: (Booking & { studio_name?: string })[];
  message?: string;
}> {
  try {
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return {
        success: false,
        bookings: [],
        message: 'Not authenticated'
      };
    }

    // Get bookings with studio information
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        studio:studios(name)
      `)
      .order('start_ts', { ascending: false });

    if (error) {
      console.error('Error fetching owner bookings:', error);
      return {
        success: false,
        bookings: [],
        message: `Failed to fetch bookings: ${error.message}`
      };
    }

    // Transform data to include studio name
    const bookingsWithStudioName = (data || []).map(booking => ({
      ...booking,
      studio_name: booking.studio?.name || 'Unknown Studio'
    }));

    return {
      success: true,
      bookings: bookingsWithStudioName
    };
  } catch (error) {
    console.error('Error in getOwnerBookings:', error);
    return {
      success: false,
      bookings: [],
      message: 'An unexpected error occurred while fetching bookings'
    };
  }
}

/**
 * Update booking status (owner only)
 */
export async function updateBookingStatus(
  bookingId: string, 
  status: 'confirmed' | 'cancelled'
): Promise<{
  success: boolean;
  booking?: Booking;
  message: string;
}> {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .update({ status })
      .eq('id', bookingId)
      .select()
      .single();

    if (error) {
      console.error('Error updating booking status:', error);
      return {
        success: false,
        message: `Failed to update booking: ${error.message}`
      };
    }

    return {
      success: true,
      booking: data,
      message: `Booking ${status} successfully`
    };
  } catch (error) {
    console.error('Error in updateBookingStatus:', error);
    return {
      success: false,
      message: 'An unexpected error occurred while updating booking'
    };
  }
}

/**
 * Get bookings for a specific studio (owner only)
 */
export async function getStudioBookings(studioId: string): Promise<Booking[]> {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('studio_id', studioId)
      .order('start_ts', { ascending: false });

    if (error) {
      console.error('Error fetching studio bookings:', error);
      throw new Error(`Failed to fetch bookings: ${error.message}`);
    }

    return data || [];
  } catch (error) {
    console.error('Error in getStudioBookings:', error);
    throw error;
  }
}

/**
 * Calculate booking total cost
 */
export function calculateBookingCost(ratePerHour: number, hours: number): number {
  return ratePerHour * hours;
}

/**
 * Validate booking data before submission
 */
export function validateBookingData(data: Partial<CreateBookingData>): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!data.user_name?.trim()) {
    errors.push('Name is required');
  }

  if (!data.user_email?.trim()) {
    errors.push('Email is required');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.user_email)) {
    errors.push('Please enter a valid email address');
  }

  if (!data.start_ts) {
    errors.push('Start time is required');
  }

  if (!data.hours || data.hours < 1 || data.hours > 24) {
    errors.push('Duration must be between 1 and 24 hours');
  }

  if (data.start_ts) {
    const startDate = new Date(data.start_ts);
    const now = new Date();
    
    if (startDate <= now) {
      errors.push('Booking time must be in the future');
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}
