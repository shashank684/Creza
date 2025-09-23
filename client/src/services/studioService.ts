import { supabase } from '../lib/supabase';
import type { Studio, StudioWithStats, CreateStudioData } from '../lib/supabase';

/**
 * Get all public (active) studios with optional filtering
 */
export async function getPublicStudios(filters?: {
  location?: string;
  minRate?: number;
  maxRate?: number;
  features?: string[];
}): Promise<Studio[]> {
  try {
    let query = supabase
      .from('studios')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    // Apply filters if provided
    if (filters?.location) {
      query = query.ilike('location', `%${filters.location}%`);
    }

    if (filters?.minRate !== undefined) {
      query = query.gte('rate_per_hour', filters.minRate);
    }

    if (filters?.maxRate !== undefined) {
      query = query.lte('rate_per_hour', filters.maxRate);
    }

    if (filters?.features && filters.features.length > 0) {
      query = query.overlaps('features', filters.features);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching public studios:', error);
      throw new Error(`Failed to fetch studios: ${error.message}`);
    }

    return data || [];
  } catch (error) {
    console.error('Error in getPublicStudios:', error);
    throw error;
  }
}

/**
 * Get a single studio by ID (public access for viewing)
 */
export async function getStudioById(id: string): Promise<Studio | null> {
  try {
    const { data, error } = await supabase
      .from('studios')
      .select('*')
      .eq('id', id)
      .eq('is_active', true) // Only return active studios for public access
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No rows returned
        return null;
      }
      console.error('Error fetching studio:', error);
      throw new Error(`Failed to fetch studio: ${error.message}`);
    }

    return data;
  } catch (error) {
    console.error('Error in getStudioById:', error);
    throw error;
  }
}

/**
 * Get studios owned by the current user (for dashboard)
 */
export async function getOwnerStudios(): Promise<StudioWithStats[]> {
  try {
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      throw new Error('Not authenticated');
    }

    const { data, error } = await supabase
      .from('studios')
      .select('*')
      .eq('owner_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching owner studios:', error);
      throw new Error(`Failed to fetch your studios: ${error.message}`);
    }

    // Fetch stats for each studio
    const studiosWithStats = await Promise.all(
      (data || []).map(async (studio) => {
        try {
          const { data: stats, error: statsError } = await supabase
            .rpc('get_studio_booking_stats', { p_studio_id: studio.id });

          if (statsError) {
            console.warn('Error fetching stats for studio:', studio.id, statsError);
            return { ...studio, total_bookings: 0, total_revenue: 0 };
          }

          const statsData = stats?.[0] || { total_bookings: 0, total_revenue: 0 };
          return { ...studio, ...statsData };
        } catch (error) {
          console.warn('Error processing studio stats:', error);
          return { ...studio, total_bookings: 0, total_revenue: 0 };
        }
      })
    );

    return studiosWithStats;
  } catch (error) {
    console.error('Error in getOwnerStudios:', error);
    throw error;
  }
}

/**
 * Create a new studio (authenticated owners only)
 */
export async function createStudio(studioData: CreateStudioData): Promise<Studio> {
  try {
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      throw new Error('Not authenticated');
    }

    const { data, error } = await supabase
      .from('studios')
      .insert([{
        ...studioData,
        owner_id: user.id,
      }])
      .select()
      .single();

    if (error) {
      console.error('Error creating studio:', error);
      throw new Error(`Failed to create studio: ${error.message}`);
    }

    return data;
  } catch (error) {
    console.error('Error in createStudio:', error);
    throw error;
  }
}

/**
 * Update an existing studio (owner only)
 */
export async function updateStudio(id: string, updates: Partial<CreateStudioData>): Promise<Studio> {
  try {
    const { data, error } = await supabase
      .from('studios')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating studio:', error);
      throw new Error(`Failed to update studio: ${error.message}`);
    }

    return data;
  } catch (error) {
    console.error('Error in updateStudio:', error);
    throw error;
  }
}

/**
 * Toggle studio active status (owner only)
 */
export async function toggleStudioActive(id: string, isActive: boolean): Promise<Studio> {
  try {
    const { data, error } = await supabase
      .from('studios')
      .update({ is_active: isActive })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error toggling studio status:', error);
      throw new Error(`Failed to update studio status: ${error.message}`);
    }

    return data;
  } catch (error) {
    console.error('Error in toggleStudioActive:', error);
    throw error;
  }
}

/**
 * Delete a studio (owner only)
 */
export async function deleteStudio(id: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('studios')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting studio:', error);
      throw new Error(`Failed to delete studio: ${error.message}`);
    }
  } catch (error) {
    console.error('Error in deleteStudio:', error);
    throw error;
  }
}

/**
 * Upload images to Supabase storage and return public URLs
 */
export async function uploadStudioImages(files: File[], ownerId: string, studioId: string): Promise<string[]> {
  try {
    const uploadPromises = files.map(async (file, index) => {
      // Create unique filename
      const timestamp = Date.now();
      const fileExt = file.name.split('.').pop();
      const fileName = `${timestamp}-${index}.${fileExt}`;
      const filePath = `${ownerId}/${studioId}/${fileName}`;

      // Upload to Supabase storage
      const { data, error } = await supabase.storage
        .from('studio-images')
        .upload(filePath, file, {
          contentType: file.type,
          upsert: false
        });

      if (error) {
        console.error('Error uploading image:', error);
        throw new Error(`Failed to upload image: ${error.message}`);
      }

      // Get public URL
      const { data: publicUrlData } = supabase.storage
        .from('studio-images')
        .getPublicUrl(data.path);

      return publicUrlData.publicUrl;
    });

    const publicUrls = await Promise.all(uploadPromises);
    return publicUrls.filter(url => url); // Filter out any null/undefined URLs
  } catch (error) {
    console.error('Error in uploadStudioImages:', error);
    throw error;
  }
}

/**
 * Delete images from Supabase storage
 */
export async function deleteStudioImages(imageUrls: string[]): Promise<void> {
  try {
    // Extract file paths from public URLs
    const filePaths = imageUrls.map(url => {
      // Get the Supabase URL from the client configuration
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const bucketUrl = `${supabaseUrl}/storage/v1/object/public/studio-images/`;
      return url.replace(bucketUrl, '');
    }).filter(path => path); // Filter out invalid paths

    if (filePaths.length === 0) {
      return;
    }

    const { error } = await supabase.storage
      .from('studio-images')
      .remove(filePaths);

    if (error) {
      console.warn('Error deleting images from storage:', error);
      // Don't throw error for storage cleanup failures
    }
  } catch (error) {
    console.warn('Error in deleteStudioImages:', error);
    // Don't throw error for storage cleanup failures
  }
}
