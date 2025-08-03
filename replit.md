# SocialSync - Social Media Content Management System

## Overview

SocialSync is a comprehensive web application for managing social media content across multiple platforms using Ayrshare APIs. The system enables users to create, schedule, and analyze social media posts while providing team collaboration features and analytics insights. Built as a full-stack application with React frontend and Express.js backend, it integrates with Ayrshare's unified API to manage content across 13 major social platforms including Facebook, Instagram, Twitter, LinkedIn, TikTok, and more.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18+ with TypeScript for type safety and modern development
- **Styling**: Tailwind CSS with shadcn/ui components for consistent, responsive design
- **Build Tool**: Vite for fast development and optimized production builds
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Radix UI primitives with custom styling for accessibility and consistency

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API endpoints
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Authentication**: Replit Auth integration with OpenID Connect for secure user management
- **Session Management**: PostgreSQL-backed session storage with connect-pg-simple
- **File Handling**: Multer for media upload processing

### Database Design
- **Users Table**: Core user information with profile data
- **Profiles Table**: Ayrshare profile management for multi-user support
- **Posts Table**: Content storage with platform targeting and scheduling
- **Analytics Table**: Performance metrics and engagement data
- **Media Library Table**: Asset management for images and videos
- **Team Members Table**: Collaboration and role-based access control
- **Sessions Table**: Secure session management (required for Replit Auth)

### API Structure
- **RESTful Design**: Standard HTTP methods with consistent response formats
- **Route Organization**: Logical grouping by functionality (auth, posts, profiles, analytics)
- **Error Handling**: Centralized error management with user-friendly messages
- **Validation**: Zod schemas for request/response validation
- **Security**: Session-based authentication with CORS and rate limiting

## External Dependencies

### Core Services
- **Ayrshare API**: Primary integration for social media management across 13 platforms
  - Post creation and scheduling
  - Analytics and engagement metrics
  - Media upload and management
  - Profile and user management (Business Plan features)
- **Neon Database**: PostgreSQL hosting with serverless architecture
- **Replit Auth**: OpenID Connect authentication service

### Development Tools
- **Drizzle Kit**: Database schema management and migrations
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Production bundling for server-side code

### UI/UX Libraries
- **Radix UI**: Accessible component primitives
- **Lucide React**: Icon library for consistent iconography
- **Class Variance Authority**: Utility for component variant management
- **React Hook Form**: Form state management with validation

### Utility Libraries
- **Date-fns**: Date manipulation and formatting
- **Zod**: Runtime type validation and schema definition
- **Memoizee**: Function memoization for performance optimization
- **Nanoid**: Unique identifier generation

The architecture follows a modular approach with clear separation of concerns, enabling scalable development and maintenance while providing a seamless user experience for social media content management.