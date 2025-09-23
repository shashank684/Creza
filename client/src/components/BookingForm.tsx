import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { combineLocalDateAndTimeToUTC, formatCurrency } from '../lib/format';
import { checkAvailability, createBooking, validateBookingData } from '../services/bookingService';
import LoadingSpinner from './LoadingSpinner';
import { useToast } from '@/hooks/use-toast';
import type { Studio } from '../lib/supabase';

interface BookingFormData {
  user_name: string;
  user_email: string;
  user_phone: string;
  date: string;
  time: string;
  hours: number;
}

interface BookingFormProps {
  studio: Studio;
  onBookingSuccess?: (bookingId: string) => void;
}

type AvailabilityStatus = 'checking' | 'available' | 'unavailable' | 'error';

export default function BookingForm({ studio, onBookingSuccess }: BookingFormProps) {
  const [availabilityStatus, setAvailabilityStatus] = useState<AvailabilityStatus>('checking');
  const [availabilityMessage, setAvailabilityMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<BookingFormData>({
    defaultValues: {
      hours: 2,
    }
  });

  const watchedDate = watch('date');
  const watchedTime = watch('time');
  const watchedHours = watch('hours');

  // Check availability when date, time, or hours change
  useEffect(() => {
    const checkCurrentAvailability = async () => {
      if (!watchedDate || !watchedTime || !watchedHours) {
        setAvailabilityStatus('checking');
        setAvailabilityMessage('Please select date, time, and duration');
        return;
      }

      try {
        setAvailabilityStatus('checking');
        setAvailabilityMessage('Checking availability...');

        const startTs = combineLocalDateAndTimeToUTC(watchedDate, watchedTime);
        const endTs = new Date(new Date(startTs).getTime() + watchedHours * 60 * 60 * 1000).toISOString();

        const result = await checkAvailability(studio.id, startTs, endTs);

        if (result.available) {
          setAvailabilityStatus('available');
          setAvailabilityMessage(result.message || 'Time slot is available!');
        } else {
          setAvailabilityStatus('unavailable');
          setAvailabilityMessage(result.message || 'Time slot is not available');
        }
      } catch (error) {
        console.error('Error checking availability:', error);
        setAvailabilityStatus('error');
        setAvailabilityMessage('Error checking availability. Please try again.');
      }
    };

    const timeoutId = setTimeout(checkCurrentAvailability, 500); // Debounce
    return () => clearTimeout(timeoutId);
  }, [watchedDate, watchedTime, watchedHours, studio.id]);

  const onSubmit = async (data: BookingFormData) => {
    try {
      setIsSubmitting(true);

      // Validate form data
      const validation = validateBookingData({
        ...data,
        studio_id: studio.id,
        start_ts: combineLocalDateAndTimeToUTC(data.date, data.time),
        end_ts: new Date(
          new Date(combineLocalDateAndTimeToUTC(data.date, data.time)).getTime() + 
          data.hours * 60 * 60 * 1000
        ).toISOString(),
        hours: data.hours,
      });

      if (!validation.valid) {
        toast({
          variant: "destructive",
          title: "Validation Error",
          description: validation.errors.join(', '),
        });
        return;
      }

      // Create booking
      const startTs = combineLocalDateAndTimeToUTC(data.date, data.time);
      const endTs = new Date(new Date(startTs).getTime() + data.hours * 60 * 60 * 1000).toISOString();

      const result = await createBooking({
        studio_id: studio.id,
        user_name: data.user_name.trim(),
        user_email: data.user_email.trim(),
        user_phone: data.user_phone?.trim() || undefined,
        start_ts: startTs,
        end_ts: endTs,
        hours: data.hours,
      });

      if (result.success && result.booking) {
        toast({
          title: "Booking Confirmed!",
          description: `Your booking at ${studio.name} has been confirmed. You'll receive a confirmation email shortly.`,
        });
        
        onBookingSuccess?.(result.booking.id);
      } else {
        toast({
          variant: "destructive",
          title: "Booking Failed",
          description: result.message,
        });
      }
    } catch (error) {
      console.error('Error submitting booking:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalCost = watchedHours ? studio.rate_per_hour * watchedHours : 0;

  // Get minimum date (today)
  const today = new Date().toISOString().split('T')[0];

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Book This Studio</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Personal Information */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="user_name">Your Name *</Label>
              <Input
                id="user_name"
                {...register('user_name', { required: 'Name is required' })}
                placeholder="Enter your name"
                data-testid="input-user-name"
              />
              {errors.user_name && (
                <p className="text-sm text-destructive mt-1">{errors.user_name.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="user_email">Email *</Label>
              <Input
                id="user_email"
                type="email"
                {...register('user_email', { 
                  required: 'Email is required',
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: 'Please enter a valid email address'
                  }
                })}
                placeholder="your@email.com"
                data-testid="input-user-email"
              />
              {errors.user_email && (
                <p className="text-sm text-destructive mt-1">{errors.user_email.message}</p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="user_phone">Phone Number</Label>
            <Input
              id="user_phone"
              type="tel"
              {...register('user_phone')}
              placeholder="(555) 123-4567"
              data-testid="input-user-phone"
            />
          </div>

          {/* Booking Details */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="date">Date *</Label>
              <Input
                id="date"
                type="date"
                min={today}
                {...register('date', { required: 'Date is required' })}
                data-testid="input-booking-date"
              />
              {errors.date && (
                <p className="text-sm text-destructive mt-1">{errors.date.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="time">Start Time *</Label>
              <Input
                id="time"
                type="time"
                {...register('time', { required: 'Start time is required' })}
                data-testid="input-booking-time"
              />
              {errors.time && (
                <p className="text-sm text-destructive mt-1">{errors.time.message}</p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="hours">Duration *</Label>
            <Select
              value={watchedHours?.toString() || ''}
              onValueChange={(value) => setValue('hours', parseInt(value))}
            >
              <SelectTrigger data-testid="select-booking-hours">
                <SelectValue placeholder="Select duration" />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((hour) => (
                  <SelectItem key={hour} value={hour.toString()}>
                    {hour} hour{hour !== 1 ? 's' : ''} - {formatCurrency(studio.rate_per_hour * hour)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Availability Status */}
          {(watchedDate && watchedTime && watchedHours) && (
            <div className={`p-4 rounded-lg ${
              availabilityStatus === 'available' ? 'bg-green-50 text-green-700' :
              availabilityStatus === 'unavailable' ? 'bg-red-50 text-red-700' :
              availabilityStatus === 'error' ? 'bg-red-50 text-red-700' :
              'bg-blue-50 text-blue-700'
            }`}>
              <div className="flex items-center gap-2">
                {availabilityStatus === 'checking' && <LoadingSpinner size="sm" />}
                {availabilityStatus === 'available' && <CheckCircle className="w-4 h-4" />}
                {availabilityStatus === 'unavailable' && <AlertCircle className="w-4 h-4" />}
                {availabilityStatus === 'error' && <AlertCircle className="w-4 h-4" />}
                <span className="text-sm font-medium" data-testid="text-availability-status">
                  {availabilityMessage}
                </span>
              </div>
            </div>
          )}

          {/* Total Cost */}
          {totalCost > 0 && (
            <div className="p-4 bg-accent/20 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Total Cost:</span>
                <span className="text-xl font-bold text-foreground" data-testid="text-total-cost">
                  {formatCurrency(totalCost)}
                </span>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full"
            disabled={
              isSubmitting || 
              availabilityStatus !== 'available' ||
              !watchedDate || 
              !watchedTime || 
              !watchedHours
            }
            data-testid="button-submit-booking"
          >
            {isSubmitting ? (
              <div className="flex items-center gap-2">
                <LoadingSpinner size="sm" />
                Creating Booking...
              </div>
            ) : (
              `Book Studio - ${formatCurrency(totalCost)}`
            )}
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            Your booking will be confirmed immediately. Cancellation policy applies.
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
