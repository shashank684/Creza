# Overview

Creza is a modern studio booking platform that enables studio owners to list and manage their spaces while allowing users to book studios without requiring registration. The application serves as a two-sided marketplace with distinct user experiences: authenticated studio owners who can manage their listings and bookings through a dashboard, and anonymous users who can browse and book studios directly.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built as a single-page React application using modern React patterns:

- **Framework**: React 18 with TypeScript for type safety
- **Build Tool**: Vite for fast development and optimized builds
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **Form Handling**: React Hook Form with validation for all user inputs
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design system and light theme

The application follows a component-based architecture with clear separation between pages, reusable components, and services. Key architectural decisions include:

- **Protected Routes**: Authentication wrapper components that redirect unauthorized users
- **Service Layer**: Dedicated service modules for API interactions (studioService, bookingService, ownerService)
- **Type Safety**: Comprehensive TypeScript types shared between frontend and backend
- **Responsive Design**: Mobile-first approach with accessibility considerations

## Backend Architecture

The backend uses a hybrid approach combining Supabase for core services with a minimal Express.js server:

- **Database**: PostgreSQL via Supabase with custom RPC functions for business logic
- **Authentication**: Supabase Auth handling email/password authentication for studio owners
- **File Storage**: Supabase Storage for studio images with client-side compression
- **API Layer**: Express.js server for potential custom endpoints and middleware

Key backend design decisions:

- **Row Level Security (RLS)**: Database-level security policies ensuring data isolation
- **Server-side Validation**: Critical booking overlap prevention handled via SQL functions
- **Anonymous Bookings**: Users can book without authentication, using contact details
- **Image Optimization**: Client-side compression before upload to minimize storage costs

## Database Schema

The PostgreSQL schema includes:

- **Studios**: Owner-managed listings with features, pricing, and images
- **Bookings**: Time-based reservations with conflict prevention
- **Authentication**: Managed by Supabase with custom user profiles

Critical business logic is implemented as database functions, particularly the `is_studio_available` function that prevents double-bookings through atomic operations.

## Security Model

- **Owner Authentication**: Email/password only, no third-party OAuth providers
- **Anonymous Bookings**: No authentication required for end users
- **API Security**: Service role key restricted to server-side operations only
- **Data Isolation**: RLS policies ensure owners can only access their own data
- **Input Validation**: Both client-side and server-side validation for all forms

## Performance Considerations

- **Image Handling**: Client-side compression reduces upload times and storage costs
- **Caching**: TanStack Query provides intelligent caching of API responses
- **Lazy Loading**: Components and images loaded on demand
- **Bundle Optimization**: Vite's tree shaking and code splitting for minimal bundle sizes

# External Dependencies

## Primary Infrastructure

- **Supabase**: Complete backend-as-a-service providing PostgreSQL database, authentication, and file storage
- **Vercel/Replit**: Deployment platforms for hosting the application

## Core Libraries

- **React 18**: Frontend framework with hooks and concurrent features
- **TypeScript**: Type safety and developer experience
- **Vite**: Build tool and development server
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form handling and validation
- **Wouter**: Lightweight routing solution

## UI and Styling

- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: Pre-built component library
- **Radix UI**: Accessible primitive components
- **Lucide React**: Icon library

## Image Processing

- **browser-image-compression**: Client-side image optimization before upload

## Date/Time Handling

- **date-fns**: Date manipulation and formatting utilities

## Development Tools

- **Drizzle Kit**: Database schema management and migrations
- **ESBuild**: Fast JavaScript bundler for production builds