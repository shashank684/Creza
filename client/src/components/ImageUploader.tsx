import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Upload, X, Image as ImageIcon, AlertCircle } from 'lucide-react';
import imageCompression from 'browser-image-compression';
import LoadingSpinner from './LoadingSpinner';

interface ImageUploaderProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
  maxImages?: number;
  maxFileSizeMB?: number;
  disabled?: boolean;
}

export default function ImageUploader({
  images,
  onImagesChange,
  maxImages = 10,
  maxFileSizeMB = 5,
  disabled = false,
}: ImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [compressionProgress, setCompressionProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const compressionOptions = {
    maxSizeMB: 1, // Compress to max 1MB
    maxWidthOrHeight: 1920, // Max dimension 1920px
    useWebWorker: true,
    onProgress: (progress: number) => {
      setCompressionProgress(Math.round(progress));
    },
  };

  const handleFileSelect = async (files: FileList) => {
    if (disabled) return;
    
    setError(null);
    setIsUploading(true);
    setCompressionProgress(0);

    try {
      const fileArray = Array.from(files);
      
      // Check if adding these files would exceed the limit
      if (images.length + fileArray.length > maxImages) {
        throw new Error(`You can only upload up to ${maxImages} images total.`);
      }

      // Validate file types and sizes
      for (const file of fileArray) {
        if (!file.type.startsWith('image/')) {
          throw new Error(`${file.name} is not an image file.`);
        }
        
        if (file.size > maxFileSizeMB * 1024 * 1024) {
          throw new Error(`${file.name} is larger than ${maxFileSizeMB}MB.`);
        }
      }

      // Compress images
      const compressedFiles: File[] = [];
      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i];
        try {
          const compressedFile = await imageCompression(file, compressionOptions);
          compressedFiles.push(compressedFile);
        } catch (compressionError) {
          console.warn(`Failed to compress ${file.name}:`, compressionError);
          // If compression fails, use original file (as long as it's under size limit)
          compressedFiles.push(file);
        }
      }

      // Convert compressed files to base64 URLs for preview
      const imageUrls: string[] = [];
      for (const file of compressedFiles) {
        try {
          const url = await fileToBase64(file);
          imageUrls.push(url);
        } catch (err) {
          console.error('Error converting file to base64:', err);
        }
      }

      // Add new images to existing ones
      onImagesChange([...images, ...imageUrls]);
    } catch (error) {
      console.error('Error processing images:', error);
      setError(error instanceof Error ? error.message : 'Failed to process images');
    } finally {
      setIsUploading(false);
      setCompressionProgress(0);
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (indexToRemove: number) => {
    if (disabled) return;
    
    const updatedImages = images.filter((_, index) => index !== indexToRemove);
    onImagesChange(updatedImages);
  };

  const triggerFileInput = () => {
    if (disabled) return;
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      <Card 
        className={`border-2 border-dashed transition-colors ${
          disabled 
            ? 'border-muted bg-muted/20' 
            : 'border-border hover:border-primary/50 cursor-pointer'
        }`}
      >
        <CardContent className="p-8">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => e.target.files && handleFileSelect(e.target.files)}
            className="hidden"
            disabled={disabled}
            data-testid="input-image-upload"
          />
          
          <button
            onClick={triggerFileInput}
            disabled={disabled || isUploading}
            className="w-full flex flex-col items-center justify-center text-center space-y-4"
            data-testid="button-upload-trigger"
          >
            {isUploading ? (
              <>
                <LoadingSpinner size="lg" />
                <div>
                  <p className="text-foreground font-medium">
                    Compressing images...
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {compressionProgress}% complete
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                  <Upload className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-foreground font-medium mb-2">
                    Click to upload studio images
                  </p>
                  <p className="text-sm text-muted-foreground">
                    PNG, JPG up to {maxFileSizeMB}MB each • Max {maxImages} images
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Images will be automatically compressed for optimal performance
                  </p>
                </div>
              </>
            )}
          </button>
        </CardContent>
      </Card>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-lg">
          <AlertCircle className="w-4 h-4" />
          <span className="text-sm" data-testid="error-upload">
            {error}
          </span>
        </div>
      )}

      {/* Image Preview Grid */}
      {images.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium text-foreground">
              Uploaded Images ({images.length}/{maxImages})
            </h4>
            <Badge variant="outline" data-testid="badge-image-count">
              {images.length} image{images.length !== 1 ? 's' : ''}
            </Badge>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {images.map((imageUrl, index) => (
              <div key={index} className="relative group">
                <div className="aspect-square bg-muted rounded-lg overflow-hidden">
                  <img
                    src={imageUrl}
                    alt={`Studio image ${index + 1}`}
                    className="w-full h-full object-cover"
                    data-testid={`img-preview-${index}`}
                  />
                </div>
                
                {!disabled && (
                  <button
                    onClick={() => removeImage(index)}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:scale-110"
                    data-testid={`button-remove-image-${index}`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                
                {index === 0 && (
                  <Badge 
                    className="absolute bottom-2 left-2 text-xs"
                    data-testid="badge-primary-image"
                  >
                    Primary
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
