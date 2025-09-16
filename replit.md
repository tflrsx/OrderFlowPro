# Order Management System

## Overview

This is a professional securities trading order management system built for financial institutions. The application serves four distinct user roles: Account Managers who create orders, Traders who execute them, Operations teams who enrich and book trades, and Admins who manage the system. The platform handles the complete order lifecycle from creation through execution to final booking, with comprehensive audit trails and real-time market data integration.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript and Vite for development
- **UI Components**: Radix UI primitives with shadcn/ui design system
- **Styling**: Tailwind CSS with custom financial industry color scheme
- **State Management**: TanStack Query for server state, React hooks for local state
- **Routing**: Wouter for lightweight client-side routing
- **Theme System**: Light/dark mode support with CSS custom properties

### Backend Architecture
- **Runtime**: Node.js with Express.js REST API
- **Database**: PostgreSQL with Drizzle ORM for type-safe queries
- **Session Management**: Express sessions with PostgreSQL storage
- **Email Integration**: SendGrid for order notifications
- **Development**: Hot module replacement with Vite integration

### Data Storage Solutions
- **Primary Database**: Neon PostgreSQL for production scalability
- **ORM**: Drizzle with migration support and schema validation
- **Schema Design**: Separate tables for users, clients, brokers, instruments, orders, executions, and fees
- **Audit Trail**: Change tracking without data deletion for regulatory compliance

### Authentication and Authorization
- **Authentication**: Session-based with secure cookie storage
- **Authorization**: Role-based access control (RBAC) with four distinct roles
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **Security**: HTTPS enforcement and secure session configuration

### Design System
- **Component Library**: Material Design principles adapted for financial applications
- **Color Palette**: Professional blue primary, semantic colors for buy/sell orders
- **Typography**: Inter font family optimized for financial data readability
- **Layout**: Dense data tables with responsive design for trading workflows
- **Accessibility**: WCAG compliance through Radix UI primitives

## External Dependencies

### Third-Party Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **SendGrid**: Email delivery service for trade confirmations and notifications
- **Yahoo Finance API**: Real-time market data and symbol search functionality

### Development Tools
- **Replit**: Development environment with hot reload and error overlay
- **TypeScript**: Type safety across frontend, backend, and shared schemas
- **ESBuild**: Fast bundling for production builds
- **Drizzle Kit**: Database migrations and schema management

### UI/UX Libraries
- **Radix UI**: Headless component primitives for accessibility
- **Lucide React**: Consistent icon library for financial interfaces
- **Class Variance Authority**: Type-safe component variants
- **React Hook Form**: Form validation with Zod schema validation
- **Date-fns**: Date manipulation for trading timestamps

### Financial Data Integration
- **Yahoo Finance 2**: Stock quotes, market data, and symbol search
- **Real-time Quotes**: Cached market data with 5-minute refresh intervals
- **Symbol Search**: Auto-complete for instrument selection
- **Market State**: Trading hours and market status integration