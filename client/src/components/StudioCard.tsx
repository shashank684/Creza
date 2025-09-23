import { Link } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin } from 'lucide-react';
import { formatCurrency } from '../lib/format';
import type { Studio } from '../lib/supabase';

interface StudioCardProps {
  studio: Studio;
  showOwnerActions?: boolean;
  onEdit?: (studio: Studio) => void;
  onToggleActive?: (studio: Studio) => void;
  onDelete?: (studio: Studio) => void;
}

export default function StudioCard({ 
  studio, 
  showOwnerActions = false,
  onEdit,
  onToggleActive,
  onDelete 
}: StudioCardProps) {
  const heroImage = studio.images?.[0] || '/api/placeholder/600/400';

  return (
    <Card className="overflow-hidden transition-all duration-200 hover:shadow-lg hover:-translate-y-1 cursor-pointer group">
      <Link href={`/studio/${studio.id}`}>
        <div className="relative">
          <img
            src={heroImage}
            alt={studio.name}
            className="w-full h-48 object-cover"
            loading="lazy"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/api/placeholder/600/400';
            }}
            data-testid={`img-studio-${studio.id}`}
          />
          {showOwnerActions && (
            <div className="absolute top-2 right-2">
              <Badge 
                variant={studio.is_active ? 'default' : 'secondary'}
                data-testid={`badge-status-${studio.id}`}
              >
                {studio.is_active ? 'Active' : 'Inactive'}
              </Badge>
            </div>
          )}
        </div>
      </Link>
      
      <CardContent className="p-6">
        <Link href={`/studio/${studio.id}`}>
          <div>
            <h3 
              className="text-xl font-semibold text-foreground mb-2 group-hover:text-primary transition-colors"
              data-testid={`text-studio-name-${studio.id}`}
            >
              {studio.name}
            </h3>
            
            {studio.location && (
              <p 
                className="text-muted-foreground mb-3 flex items-center text-sm"
                data-testid={`text-studio-location-${studio.id}`}
              >
                <MapPin className="w-4 h-4 mr-1" />
                {studio.location}
              </p>
            )}
            
            {studio.description && (
              <p 
                className="text-sm text-muted-foreground mb-4 line-clamp-2"
                data-testid={`text-studio-description-${studio.id}`}
              >
                {studio.description}
              </p>
            )}
            
            <div className="flex items-center justify-between mb-4">
              <div className="text-2xl font-bold text-foreground">
                <span data-testid={`text-studio-rate-${studio.id}`}>
                  {formatCurrency(studio.rate_per_hour)}
                </span>
                <span className="text-sm font-normal text-muted-foreground">/hour</span>
              </div>
            </div>
            
            {studio.features && studio.features.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {studio.features.slice(0, 3).map((feature, index) => (
                  <Badge 
                    key={index} 
                    variant="outline" 
                    className="text-xs"
                    data-testid={`badge-feature-${studio.id}-${index}`}
                  >
                    {feature}
                  </Badge>
                ))}
                {studio.features.length > 3 && (
                  <Badge 
                    variant="outline" 
                    className="text-xs"
                    data-testid={`badge-more-features-${studio.id}`}
                  >
                    +{studio.features.length - 3} more
                  </Badge>
                )}
              </div>
            )}
          </div>
        </Link>
        
        {showOwnerActions && (
          <div className="flex gap-2 mt-4 pt-4 border-t border-border">
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onEdit?.(studio);
              }}
              className="flex-1 px-3 py-2 border border-border text-muted-foreground rounded-md hover:bg-muted transition-colors text-sm"
              data-testid={`button-edit-${studio.id}`}
            >
              Edit
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onToggleActive?.(studio);
              }}
              className="flex-1 px-3 py-2 bg-muted text-muted-foreground rounded-md hover:bg-border transition-colors text-sm"
              data-testid={`button-toggle-${studio.id}`}
            >
              {studio.is_active ? 'Deactivate' : 'Activate'}
            </button>
            {onDelete && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (window.confirm('Are you sure you want to delete this studio?')) {
                    onDelete(studio);
                  }
                }}
                className="px-3 py-2 bg-destructive text-destructive-foreground rounded-md hover:bg-destructive/90 transition-colors text-sm"
                data-testid={`button-delete-${studio.id}`}
              >
                Delete
              </button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
