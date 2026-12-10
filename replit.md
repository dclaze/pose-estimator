# AR Music Game

## Overview

This is an interactive AR (Augmented Reality) music game application that uses computer vision and gesture recognition to create virtual musical instruments. Players can use hand movements and body poses detected through their camera to play drums, piano, and guitar in real-time. The application combines a React frontend with Three.js 3D graphics, MediaPipe pose detection, and a Node.js/Express backend with PostgreSQL database support.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for the user interface and component structure
- **Three.js and React Three Fiber** for 3D rendering of virtual instruments
- **MediaPipe** integration for real-time hand and pose detection from camera feed
- **Tailwind CSS** with custom design system using Radix UI components
- **Zustand** for lightweight state management across instruments, audio, and game phases
- **TanStack Query** for server state management and API interactions
- **Vite** as the build tool with hot module replacement for development

### Backend Architecture
- **Express.js** server with TypeScript for API endpoints
- **In-memory storage** implementation with interface for future database integration
- **Drizzle ORM** configured for PostgreSQL database schema management
- **Middleware stack** for JSON parsing, CORS, error handling, and request logging
- **Development/production** build separation with ESBuild for server bundling

### Computer Vision & Audio
- **MediaPipe Hands and Pose** models for real-time gesture recognition
- **Custom gesture detection** algorithms that map hand/body movements to instrument actions
- **Web Audio API** for synthesizing instrument sounds (drums, piano, guitar)
- **Real-time canvas rendering** for pose visualization overlay on camera feed

### Data Storage
- **PostgreSQL** database with Drizzle schema for user management
- **Neon Database** serverless integration for cloud PostgreSQL hosting
- **Memory storage fallback** during development with interface abstraction
- **Migration system** through Drizzle Kit for database versioning

### State Management Strategy
- **Zustand stores** separated by domain (instruments, audio, game, MediaPipe)
- **Reactive state updates** for real-time gesture response and audio triggering
- **Immutable state patterns** with proper cleanup for camera streams and audio contexts

### Development Workflow
- **Monorepo structure** with shared TypeScript types between client/server
- **Path aliases** for clean imports (@/ for client, @shared for common code)
- **TypeScript strict mode** with comprehensive type checking
- **Hot reload** for both client and server during development

## External Dependencies

### Computer Vision & Graphics
- **@mediapipe/hands, @mediapipe/pose** - Real-time hand and body pose detection
- **@react-three/fiber, @react-three/drei** - 3D graphics rendering and utilities
- **three.js** - Core 3D graphics library for instrument visualization

### Database & ORM
- **@neondatabase/serverless** - Serverless PostgreSQL database connection
- **drizzle-orm** - Type-safe database ORM with PostgreSQL support
- **drizzle-kit** - Database migration and schema management tools

### UI & Styling
- **@radix-ui/react-*** - Comprehensive accessible component library
- **tailwindcss** - Utility-first CSS framework with custom design tokens
- **@fontsource/inter** - Inter font family for consistent typography

### State & Data Fetching  
- **zustand** - Lightweight state management for client-side application state
- **@tanstack/react-query** - Server state management with caching and synchronization

### Build & Development
- **vite** - Fast build tool with HMR and optimized bundling
- **tsx** - TypeScript execution engine for server development
- **esbuild** - Fast bundler for production server builds