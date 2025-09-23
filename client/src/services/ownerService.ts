import { supabase } from '../lib/supabase';
import type { OwnerSignupData, OwnerLoginData } from '../lib/supabase';
import type { User } from '@supabase/supabase-js';

/**
 * Sign up a new studio owner
 */
export async function signupOwner(data: OwnerSignupData): Promise<{
  success: boolean;
  user?: User;
  message: string;
}> {
  try {
    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
    });

    if (error) {
      console.error('Signup error:', error);
      
      // Handle specific auth errors
      if (error.message.includes('already registered')) {
        return {
          success: false,
          message: 'This email is already registered. Please use a different email or try logging in.'
        };
      }
      
      if (error.message.includes('Password should be')) {
        return {
          success: false,
          message: 'Password must be at least 6 characters long.'
        };
      }
      
      return {
        success: false,
        message: `Signup failed: ${error.message}`
      };
    }

    if (!authData.user) {
      return {
        success: false,
        message: 'Signup failed. Please try again.'
      };
    }

    return {
      success: true,
      user: authData.user,
      message: 'Account created successfully!'
    };
  } catch (error) {
    console.error('Error in signupOwner:', error);
    return {
      success: false,
      message: 'An unexpected error occurred during signup. Please try again.'
    };
  }
}

/**
 * Log in a studio owner
 */
export async function loginOwner(data: OwnerLoginData): Promise<{
  success: boolean;
  user?: User;
  message: string;
}> {
  try {
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      console.error('Login error:', error);
      
      // Handle specific auth errors
      if (error.message.includes('Invalid login credentials')) {
        return {
          success: false,
          message: 'Invalid email or password. Please check your credentials and try again.'
        };
      }
      
      if (error.message.includes('Email not confirmed')) {
        return {
          success: false,
          message: 'Please check your email and click the confirmation link before signing in.'
        };
      }
      
      return {
        success: false,
        message: `Login failed: ${error.message}`
      };
    }

    if (!authData.user) {
      return {
        success: false,
        message: 'Login failed. Please try again.'
      };
    }

    return {
      success: true,
      user: authData.user,
      message: 'Login successful!'
    };
  } catch (error) {
    console.error('Error in loginOwner:', error);
    return {
      success: false,
      message: 'An unexpected error occurred during login. Please try again.'
    };
  }
}

/**
 * Log out the current user
 */
export async function logoutOwner(): Promise<{
  success: boolean;
  message: string;
}> {
  try {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('Logout error:', error);
      return {
        success: false,
        message: `Logout failed: ${error.message}`
      };
    }

    return {
      success: true,
      message: 'Logged out successfully'
    };
  } catch (error) {
    console.error('Error in logoutOwner:', error);
    return {
      success: false,
      message: 'An unexpected error occurred during logout'
    };
  }
}

/**
 * Get current authenticated user
 */
export async function getCurrentUser(): Promise<{
  user: User | null;
  isAuthenticated: boolean;
}> {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error) {
      console.error('Error getting current user:', error);
      return { user: null, isAuthenticated: false };
    }

    return { user, isAuthenticated: !!user };
  } catch (error) {
    console.error('Error in getCurrentUser:', error);
    return { user: null, isAuthenticated: false };
  }
}

/**
 * Listen to auth state changes
 */
export function onAuthStateChange(callback: (user: User | null) => void) {
  const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
    callback(session?.user || null);
  });

  return subscription;
}

/**
 * Validate owner signup data
 */
export function validateSignupData(data: Partial<OwnerSignupData> & { confirmPassword?: string }): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!data.email?.trim()) {
    errors.push('Email is required');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push('Please enter a valid email address');
  }

  if (!data.password) {
    errors.push('Password is required');
  } else if (data.password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }

  if (data.confirmPassword !== undefined) {
    if (!data.confirmPassword) {
      errors.push('Please confirm your password');
    } else if (data.password !== data.confirmPassword) {
      errors.push('Passwords do not match');
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Validate owner login data
 */
export function validateLoginData(data: Partial<OwnerLoginData>): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!data.email?.trim()) {
    errors.push('Email is required');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push('Please enter a valid email address');
  }

  if (!data.password) {
    errors.push('Password is required');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}
