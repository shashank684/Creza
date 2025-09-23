import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Search } from 'lucide-react';
import StudioGrid from '../components/StudioGrid';
import LoadingSpinner from '../components/LoadingSpinner';
import { getPublicStudios } from '../services/studioService';
import type { Studio } from '../lib/supabase';

interface SearchFilters {
  location: string;
  studioType: string;
  priceRange: string;
}

export default function Home() {
  const [filters, setFilters] = useState<SearchFilters>({
    location: '',
    studioType: '',
    priceRange: '',
  });
  const [searchQuery, setSearchQuery] = useState('');

  const {
    data: studios = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['studios', 'public'],
    queryFn: () => getPublicStudios(),
  });

  // Filter studios based on search and filters
  const filteredStudios = studios.filter((studio: Studio) => {
    // Location filter
    if (filters.location && !studio.location?.toLowerCase().includes(filters.location.toLowerCase())) {
      return false;
    }

    // Search query filter (searches name, location, description)
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesName = studio.name.toLowerCase().includes(query);
      const matchesLocation = studio.location?.toLowerCase().includes(query);
      const matchesDescription = studio.description?.toLowerCase().includes(query);
      
      if (!matchesName && !matchesLocation && !matchesDescription) {
        return false;
      }
    }

    // Studio type filter (based on features or name)
    if (filters.studioType && filters.studioType !== 'all') {
      const type = filters.studioType.toLowerCase();
      const hasTypeInName = studio.name.toLowerCase().includes(type);
      const hasTypeInFeatures = studio.features.some(feature => 
        feature.toLowerCase().includes(type)
      );
      
      if (!hasTypeInName && !hasTypeInFeatures) {
        return false;
      }
    }

    // Price range filter
    if (filters.priceRange && filters.priceRange !== 'all') {
      const rate = studio.rate_per_hour;
      switch (filters.priceRange) {
        case 'low':
          if (rate > 50) return false;
          break;
        case 'medium':
          if (rate <= 50 || rate > 100) return false;
          break;
        case 'high':
          if (rate <= 100) return false;
          break;
      }
    }

    return true;
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Search is handled by the filter effect above
    // This function mainly exists for form submission
  };

  const clearFilters = () => {
    setFilters({
      location: '',
      studioType: '',
      priceRange: '',
    });
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-primary/10 to-secondary/10 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl lg:text-6xl font-bold text-foreground mb-6">
            Find Your Perfect Studio
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            Discover and book professional studios for your creative projects. From photography to music production, find spaces that inspire.
          </p>
          
          {/* Search Form */}
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Location or studio type..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-query"
              />
            </div>
            <Button type="submit" data-testid="button-search">
              Search
            </Button>
          </form>
        </div>
      </div>

      {/* Studio Listings */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Filters and Results Header */}
        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center mb-8 gap-4">
          <div>
            <h2 className="text-3xl font-bold text-foreground">Featured Studios</h2>
            {!isLoading && (
              <p className="text-muted-foreground">
                {filteredStudios.length} studio{filteredStudios.length !== 1 ? 's' : ''} found
              </p>
            )}
          </div>
          
          {/* Filter Controls */}
          <div className="flex flex-wrap gap-2">
            <Input
              type="text"
              placeholder="Location..."
              value={filters.location}
              onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
              className="w-40"
              data-testid="input-location-filter"
            />
            
            <Select
              value={filters.studioType}
              onValueChange={(value) => setFilters(prev => ({ ...prev, studioType: value }))}
            >
              <SelectTrigger className="w-40" data-testid="select-studio-type">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="photography">Photography</SelectItem>
                <SelectItem value="music">Music</SelectItem>
                <SelectItem value="video">Video</SelectItem>
                <SelectItem value="recording">Recording</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.priceRange}
              onValueChange={(value) => setFilters(prev => ({ ...prev, priceRange: value }))}
            >
              <SelectTrigger className="w-40" data-testid="select-price-range">
                <SelectValue placeholder="Price: Any" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Price: Any</SelectItem>
                <SelectItem value="low">$0 - $50/hr</SelectItem>
                <SelectItem value="medium">$50 - $100/hr</SelectItem>
                <SelectItem value="high">$100+/hr</SelectItem>
              </SelectContent>
            </Select>

            {(filters.location || filters.studioType || filters.priceRange || searchQuery) && (
              <Button
                variant="outline"
                onClick={clearFilters}
                data-testid="button-clear-filters"
              >
                Clear Filters
              </Button>
            )}
          </div>
        </div>

        {/* Studio Grid */}
        <StudioGrid
          studios={filteredStudios}
          loading={isLoading}
          error={error?.message}
        />

        {/* Load More (placeholder for pagination) */}
        {!isLoading && filteredStudios.length > 0 && filteredStudios.length >= 9 && (
          <div className="text-center mt-12">
            <Button
              variant="outline"
              onClick={() => refetch()}
              data-testid="button-load-more"
            >
              Load More Studios
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
