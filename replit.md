# AgroGestão - SaaS Web Application for Family Farm Management

## Overview

AgroGestão is a modern, responsive SaaS web application designed for comprehensive family farm management. The platform provides multi-tenant functionality for managing rural properties, agriculture activities, livestock operations, manufacturing, commercial activities, financial tracking, supply management, and machinery maintenance. Built with a React frontend and Express.js backend, the application uses PostgreSQL (via Neon) for data persistence and JWT authentication for secure access control.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS styling
- **State Management**: TanStack React Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod schema validation
- **Styling**: Tailwind CSS with CSS variables for theming, agriculture-focused color palette

### Backend Architecture
- **Framework**: Express.js with TypeScript running on Node.js
- **API Design**: RESTful API architecture with role-based authentication middleware
- **Authentication**: JWT-based authentication with session management
- **Validation**: Zod schemas for request/response validation shared between frontend and backend
- **Error Handling**: Centralized error handling middleware with structured error responses

### Data Architecture
- **Database**: PostgreSQL hosted on Neon with connection pooling
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema**: Multi-tenant design with company-based data isolation
- **Migrations**: Drizzle Kit for database schema management

### Multi-Tenant Design
- **Company Isolation**: All data tables include `companyId` foreign key for tenant separation
- **User Roles**: Admin and user roles within each company with middleware-enforced permissions
- **Authentication Flow**: Company registration creates admin user; subsequent users join existing companies

### Module Structure
The application is organized into specialized modules:
- **Properties**: Management of farms, ranches, and rural properties with location tracking
- **Agriculture**: Crop planning, planting, cultivation, and harvest tracking
- **Livestock**: Animal management and milk production recording
- **Manufacturing**: Product creation, production tracking, and inventory management
- **Commercial**: Sales management and customer relationship tracking
- **Financial**: Accounts receivable/payable, cash flow management, and financial reporting
- **Supplies**: Inventory management for farming inputs and materials
- **Machinery**: Equipment tracking, maintenance scheduling, and cost management

### Build and Deployment
- **Development**: Vite dev server with hot module replacement and TypeScript checking
- **Production Build**: Vite frontend build with esbuild backend compilation
- **Static Assets**: Vite handles frontend assets; Express serves production static files

## External Dependencies

### Database Services
- **Neon**: Serverless PostgreSQL database with WebSocket connections for real-time capabilities
- **@neondatabase/serverless**: Official Neon client library with connection pooling

### Authentication & Security
- **bcrypt**: Password hashing for secure credential storage
- **jsonwebtoken**: JWT token generation and verification for session management
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### UI & Styling
- **Radix UI**: Comprehensive collection of accessible, unstyled UI primitives
- **Tailwind CSS**: Utility-first CSS framework with custom agriculture theme
- **Lucide React**: Consistent icon library for UI elements
- **class-variance-authority**: Type-safe variant management for component styling

### Development Tools
- **TypeScript**: Full-stack type safety with shared schema definitions
- **Drizzle Kit**: Database migration and schema management
- **ESBuild**: Fast JavaScript bundling for production builds
- **PostCSS**: CSS processing with Tailwind and Autoprefixer

### Runtime Libraries
- **date-fns**: Date manipulation and formatting utilities
- **clsx**: Conditional CSS class composition
- **ws**: WebSocket implementation for real-time database connections