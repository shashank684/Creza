import StudioCard from './StudioCard';
import LoadingSpinner from './LoadingSpinner';
import { Card, CardContent } from '@/components/ui/card';
import { AlertCircle, Plus } from 'lucide-react';
import type { Studio } from '../lib/supabase';

interface StudioGridProps {
  studios: Studio[];
  loading?: boolean;
  error?: string;
  showOwnerActions?: boolean;
  showAddCard?: boolean;
  onAddStudio?: () => void;
  onEditStudio?: (studio: Studio) => void;
  onToggleStudio?: (studio: Studio) => void;
  onDeleteStudio?: (studio: Studio) => void;
}

export default function StudioGrid({
  studios,
  loading = false,
  error,
  showOwnerActions = false,
  showAddCard = false,
  onAddStudio,
  onEditStudio,
  onToggleStudio,
  onDeleteStudio,
}: StudioGridProps) {
  // Loading State
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <Card key={index} className="overflow-hidden animate-pulse">
            <div className="w-full h-48 bg-muted" />
            <CardContent className="p-6">
              <div className="h-6 bg-muted rounded mb-3" />
              <div className="h-4 bg-muted rounded mb-3 w-3/4" />
              <div className="h-4 bg-muted rounded mb-4" />
              <div className="h-8 bg-muted rounded mb-4 w-1/2" />
              <div className="flex gap-2">
                <div className="h-6 bg-muted rounded flex-1" />
                <div className="h-6 bg-muted rounded flex-1" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <Card className="max-w-md mx-auto">
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="h-8 w-8 text-destructive" />
            <h3 className="text-lg font-semibold text-foreground">Error Loading Studios</h3>
          </div>
          <p className="text-sm text-muted-foreground" data-testid="error-message">
            {error}
          </p>
        </CardContent>
      </Card>
    );
  }

  // Empty State
  if (!studios.length && !showAddCard) {
    return (
      <Card className="max-w-md mx-auto">
        <CardContent className="pt-6 text-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">No Studios Found</h3>
          <p className="text-sm text-muted-foreground" data-testid="empty-state-message">
            {showOwnerActions 
              ? "You haven't created any studios yet. Click 'Add Studio' to get started."
              : "No studios match your search criteria. Try adjusting your filters."
            }
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {/* Studio Cards */}
      {studios.map((studio) => (
        <StudioCard
          key={studio.id}
          studio={studio}
          showOwnerActions={showOwnerActions}
          onEdit={onEditStudio}
          onToggleActive={onToggleStudio}
          onDelete={onDeleteStudio}
        />
      ))}

      {/* Add Studio Card */}
      {showAddCard && (
        <Card className="border-2 border-dashed border-border hover:border-primary/50 transition-colors cursor-pointer">
          <button
            onClick={onAddStudio}
            className="w-full h-full min-h-[300px] p-8 flex flex-col items-center justify-center text-center"
            data-testid="button-add-studio-card"
          >
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
              <Plus className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">Add New Studio</h3>
            <p className="text-muted-foreground">
              Create a new studio listing to start receiving bookings
            </p>
          </button>
        </Card>
      )}
    </div>
  );
}
