import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';
import ImageUploader from './ImageUploader';
import LoadingSpinner from './LoadingSpinner';
import { useToast } from '@/hooks/use-toast';
import type { Studio, CreateStudioData } from '../lib/supabase';

interface StudioFormData {
  name: string;
  description: string;
  location: string;
  rate_per_hour: number;
  features: string[];
}

interface StudioFormProps {
  studio?: Studio;
  onSubmit: (data: CreateStudioData) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const AVAILABLE_FEATURES = [
  'Professional Lighting',
  'Backdrops',
  'Props Available',
  'Parking',
  'Climate Control',
  'WiFi',
  'Soundproofing',
  'Green Screen',
  'Equipment Rental',
  'Makeup Station',
  'Changing Room',
  'Catering Available',
];

export default function StudioForm({ 
  studio, 
  onSubmit, 
  onCancel, 
  isSubmitting = false 
}: StudioFormProps) {
  const [images, setImages] = useState<string[]>(studio?.images || []);
  const [customFeatures, setCustomFeatures] = useState<string[]>(
    studio?.features.filter(f => !AVAILABLE_FEATURES.includes(f)) || []
  );
  const [newFeature, setNewFeature] = useState('');
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<StudioFormData>({
    defaultValues: {
      name: studio?.name || '',
      description: studio?.description || '',
      location: studio?.location || '',
      rate_per_hour: studio?.rate_per_hour || 0,
      features: studio?.features || [],
    }
  });

  const selectedFeatures = watch('features');

  const handleFeatureChange = (feature: string, checked: boolean) => {
    const currentFeatures = selectedFeatures || [];
    if (checked) {
      setValue('features', [...currentFeatures, feature]);
    } else {
      setValue('features', currentFeatures.filter(f => f !== feature));
    }
  };

  const addCustomFeature = () => {
    if (!newFeature.trim()) return;
    
    const feature = newFeature.trim();
    
    // Check if feature already exists
    if (selectedFeatures.includes(feature) || customFeatures.includes(feature)) {
      toast({
        variant: "destructive",
        title: "Feature already exists",
        description: "This feature has already been added.",
      });
      return;
    }

    setCustomFeatures(prev => [...prev, feature]);
    setValue('features', [...selectedFeatures, feature]);
    setNewFeature('');
  };

  const removeCustomFeature = (featureToRemove: string) => {
    setCustomFeatures(prev => prev.filter(f => f !== featureToRemove));
    setValue('features', selectedFeatures.filter(f => f !== featureToRemove));
  };

  const handleFormSubmit = async (data: StudioFormData) => {
    try {
      // Validate images
      if (images.length === 0) {
        toast({
          variant: "destructive",
          title: "Images Required",
          description: "Please upload at least one image for your studio.",
        });
        return;
      }

      // Prepare studio data
      const studioData: CreateStudioData = {
        name: data.name.trim(),
        description: data.description.trim(),
        location: data.location.trim(),
        rate_per_hour: data.rate_per_hour,
        features: data.features || [],
        images: images,
      };

      await onSubmit(studioData);
    } catch (error) {
      console.error('Error submitting studio form:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save studio. Please try again.",
      });
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>
          {studio ? 'Edit Studio' : 'Add New Studio'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Studio Name *</Label>
              <Input
                id="name"
                {...register('name', { required: 'Studio name is required' })}
                placeholder="e.g. Lumina Photography Studio"
                data-testid="input-studio-name"
              />
              {errors.name && (
                <p className="text-sm text-destructive mt-1">{errors.name.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="rate_per_hour">Rate per Hour ($) *</Label>
              <Input
                id="rate_per_hour"
                type="number"
                min="1"
                step="1"
                {...register('rate_per_hour', { 
                  required: 'Rate is required',
                  min: { value: 1, message: 'Rate must be at least $1' },
                  valueAsNumber: true
                })}
                placeholder="75"
                data-testid="input-studio-rate"
              />
              {errors.rate_per_hour && (
                <p className="text-sm text-destructive mt-1">{errors.rate_per_hour.message}</p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="location">Location *</Label>
            <Input
              id="location"
              {...register('location', { required: 'Location is required' })}
              placeholder="Downtown Creative District"
              data-testid="input-studio-location"
            />
            {errors.location && (
              <p className="text-sm text-destructive mt-1">{errors.location.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              rows={4}
              {...register('description')}
              placeholder="Describe your studio, equipment, and what makes it special..."
              data-testid="textarea-studio-description"
            />
          </div>

          {/* Features */}
          <div>
            <Label className="text-base font-medium">Features</Label>
            <div className="mt-2 space-y-4">
              {/* Predefined Features */}
              <div className="grid grid-cols-2 gap-3">
                {AVAILABLE_FEATURES.map((feature) => (
                  <div key={feature} className="flex items-center space-x-2">
                    <Checkbox
                      id={`feature-${feature}`}
                      checked={selectedFeatures?.includes(feature) || false}
                      onCheckedChange={(checked) => 
                        handleFeatureChange(feature, checked as boolean)
                      }
                      data-testid={`checkbox-feature-${feature.toLowerCase().replace(/\s+/g, '-')}`}
                    />
                    <Label 
                      htmlFor={`feature-${feature}`}
                      className="text-sm font-normal cursor-pointer"
                    >
                      {feature}
                    </Label>
                  </div>
                ))}
              </div>

              {/* Custom Features */}
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Input
                    value={newFeature}
                    onChange={(e) => setNewFeature(e.target.value)}
                    placeholder="Add custom feature..."
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomFeature();
                      }
                    }}
                    data-testid="input-custom-feature"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addCustomFeature}
                    disabled={!newFeature.trim()}
                    data-testid="button-add-feature"
                  >
                    Add
                  </Button>
                </div>

                {/* Display Custom Features */}
                {customFeatures.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {customFeatures.map((feature) => (
                      <Badge
                        key={feature}
                        variant="secondary"
                        className="pr-1"
                        data-testid={`badge-custom-feature-${feature.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        {feature}
                        <button
                          type="button"
                          onClick={() => removeCustomFeature(feature)}
                          className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
                          data-testid={`button-remove-feature-${feature.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Image Upload */}
          <div>
            <Label className="text-base font-medium">Studio Images *</Label>
            <div className="mt-2">
              <ImageUploader
                images={images}
                onImagesChange={setImages}
                maxImages={10}
                disabled={isSubmitting}
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}
              className="flex-1"
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || images.length === 0}
              className="flex-1"
              data-testid="button-submit"
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <LoadingSpinner size="sm" />
                  {studio ? 'Updating...' : 'Creating...'}
                </div>
              ) : (
                studio ? 'Update Studio' : 'Create Studio'
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
