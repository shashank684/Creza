# Creza MVP - Studio Booking Platform

A modern studio booking platform built with React, TypeScript, Vite, and Supabase. Studio owners can manage their listings while users can book studios without requiring registration.

## Features

- **Studio Owners**: Email/password authentication, studio management dashboard, booking management
- **Public Users**: Browse and book studios without registration
- **Real-time Availability**: Server-side booking overlap prevention
- **Image Management**: Client-side compression and Supabase storage integration
- **Responsive Design**: Minimal, light, and accessible UI

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Forms**: React Hook Form with validation
- **State Management**: TanStack Query for server state
- **Styling**: Tailwind CSS with custom light theme

## Supabase Setup

### 1. Create Supabase Project

1. Go to the [Supabase dashboard](https://supabase.com/dashboard/projects)
2. Create a new project
3. Wait for the project to be fully provisioned

### 2. Configure Database

1. In your Supabase project, go to the SQL Editor
2. Copy and paste the entire contents of `sql/create_schema.sql`
3. Click "Run" to execute the schema creation

### 3. Configure Storage

1. Go to Storage in your Supabase dashboard
2. Create a new bucket named `studio-images`
3. Set the bucket to **public** for MVP simplicity
4. For production, consider using private bucket with signed URLs

### 4. Configure Authentication

1. Go to Authentication → Settings
2. Enable Email auth
3. Disable all external OAuth providers (Google, GitHub, etc.)
4. Optional: Customize email templates for signup confirmation

### 5. Environment Variables

Copy `.env.example` to `.env` and fill in your Supabase credentials:

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
