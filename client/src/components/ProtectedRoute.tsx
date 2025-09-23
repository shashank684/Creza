import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { getCurrentUser } from '../services/ownerService';
import LoadingSpinner from './LoadingSpinner';
import { Card, CardContent } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';
import type { User } from '@supabase/supabase-js';

interface ProtectedRouteProps {
  children: React.ReactNode;
  redirectTo?: string;
}

export default function ProtectedRoute({ 
  children, 
  redirectTo = '/owner-auth' 
}: ProtectedRouteProps) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, setLocation] = useLocation();

  useEffect(() => {
    checkAuthentication();
  }, []);

  const checkAuthentication = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { user: currentUser, isAuthenticated } = await getCurrentUser();
      
      if (!isAuthenticated || !currentUser) {
        // Not authenticated, redirect to auth page
        setLocation(redirectTo);
        return;
      }
      
      setUser(currentUser);
    } catch (error) {
      console.error('Error checking authentication:', error);
      setError('Failed to verify authentication status');
    } finally {
      setLoading(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center space-y-4">
              <LoadingSpinner size="lg" />
              <div className="text-center">
                <h3 className="text-lg font-semibold text-foreground">
                  Checking Authentication
                </h3>
                <p className="text-sm text-muted-foreground">
                  Please wait while we verify your session...
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertCircle className="h-8 w-8 text-destructive" />
              <h3 className="text-lg font-semibold text-foreground">
                Authentication Error
              </h3>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              {error}
            </p>
            <button
              onClick={() => setLocation(redirectTo)}
              className="w-full bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
              data-testid="button-go-to-auth"
            >
              Go to Login
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // User is authenticated, render protected content
  if (user) {
    return <>{children}</>;
  }

  // Fallback (shouldn't reach here)
  return null;
}
