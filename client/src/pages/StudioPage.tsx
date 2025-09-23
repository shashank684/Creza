import { useParams, useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, MapPin, ExternalLink } from 'lucide-react';
import StudioCarousel from '../components/StudioCarousel';
import BookingForm from '../components/BookingForm';
import LoadingSpinner from '../components/LoadingSpinner';
import { getStudioById } from '../services/studioService';
import { formatCurrency } from '../lib/format';

export default function StudioPage() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const studioId = params.id as string;

  const {
    data: studio,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['studio', studioId],
    queryFn: () => getStudioById(studioId),
    enabled: !!studioId,
  });

  const handleBookingSuccess = (bookingId: string) => {
    console.log('Booking created successfully:', bookingId);
    // Could show a success modal or redirect to confirmation page
  };

  // Loading State
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center space-y-4">
              <LoadingSpinner size="lg" />
              <div className="text-center">
                <h3 className="text-lg font-semibold text-foreground">
                  Loading Studio
                </h3>
                <p className="text-sm text-muted-foreground">
                  Please wait while we fetch the studio details...
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Error State
  if (error || !studio) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Studio Not Found
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                The studio you're looking for doesn't exist or is no longer available.
              </p>
              <Button onClick={() => setLocation('/')} data-testid="button-back-home">
                Back to Studios
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const googleMapsUrl = studio.location 
    ? `https://maps.google.com/?q=${encodeURIComponent(studio.location)}`
    : null;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => setLocation('/')}
          className="mb-6 p-0 h-auto"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Studios
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left Column - Images */}
          <div className="space-y-4">
            <StudioCarousel 
              images={studio.images} 
              studioName={studio.name}
            />
          </div>

          {/* Right Column - Details & Booking */}
          <div className="space-y-6">
            {/* Studio Header */}
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-studio-name">
                {studio.name}
              </h1>
              {studio.location && (
                <div className="flex items-center text-xl text-muted-foreground">
                  <MapPin className="w-5 h-5 mr-2" />
                  <span data-testid="text-studio-location">{studio.location}</span>
                  {googleMapsUrl && (
                    <a
                      href={googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-2 text-primary hover:text-primary/80"
                      data-testid="link-google-maps"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Rate */}
            <div className="text-3xl font-bold text-foreground">
              <span data-testid="text-studio-rate">
                {formatCurrency(studio.rate_per_hour)}
              </span>
              <span className="text-lg font-normal text-muted-foreground">/hour</span>
            </div>

            {/* Description */}
            {studio.description && (
              <Card>
                <CardContent className="pt-6">
                  <h3 className="text-lg font-semibold text-foreground mb-3">
                    Description
                  </h3>
                  <p className="text-muted-foreground leading-relaxed" data-testid="text-studio-description">
                    {studio.description}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Features */}
            {studio.features && studio.features.length > 0 && (
              <Card>
                <CardContent className="pt-6">
                  <h3 className="text-lg font-semibold text-foreground mb-3">
                    Features
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {studio.features.map((feature, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="text-sm"
                        data-testid={`badge-feature-${index}`}
                      >
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Booking Form */}
            <BookingForm
              studio={studio}
              onBookingSuccess={handleBookingSuccess}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
