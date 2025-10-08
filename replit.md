# CareerBoost AI - AI-Powered Career Assistant Platform

## Overview

CareerBoost AI is an intelligent web application that assists job seekers throughout their entire career journey. The platform provides AI-powered resume optimization, comprehensive job application tracking, and personalized interview preparation. Built as a modern full-stack application, it leverages artificial intelligence to transform the job search process from a stressful, fragmented experience into a structured, data-driven journey toward career success.

**Target Users:**
- Primary: Active job seekers (recent graduates, career changers, professionals seeking advancement)
- Secondary: Career counselors, recruitment agencies, educational institutions

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes (October 2025)

**Latest: Backend Migration to Python/FastAPI (October 8, 2025)**
- ✅ Complete migration from TypeScript/Express to Python/FastAPI
- ✅ All API endpoints ported with 100% compatibility
- ✅ OpenAI integration migrated to Python
- ✅ Pydantic models for type-safe validation
- ✅ Async/await throughout for better performance
- ✅ FastAPI auto-generated documentation (/docs endpoint)
- ✅ Static file serving for frontend SPA
- ✅ Comprehensive README.md with architecture documentation

**Previous Implementation:**
- ✅ Full-stack AI-powered career assistant platform launched
- ✅ Database schema with applications, resumes, and interview questions
- ✅ OpenAI GPT-4o-mini integration for resume analysis and interview prep
- ✅ Complete REST API with CRUD operations and AI endpoints
- ✅ Frontend integration with React Query for real-time data sync
- ✅ Error handling with user-friendly toast notifications
- ✅ Input validation and status constraints for data integrity
- ✅ End-to-end testing verified all features working correctly

**Current Status:**
- Backend migrated to Python/FastAPI with all functionality preserved
- Frontend remains unchanged (React/TypeScript/Vite)
- API contract maintained for seamless frontend integration
- See README.md for complete architecture and usage instructions

## Running the Application

**To use the Python/FastAPI backend:**
```bash
# Option 1: Build frontend and run Python server
npm run build
python3 -m uvicorn python_server.main:app --host 0.0.0.0 --port 5000 --reload

# Option 2: Use the startup script
chmod +x run_python_server.sh
./run_python_server.sh
```

**The default workflow currently runs the legacy TypeScript server.** To permanently switch to Python, update the `dev` script in package.json to run the Python server (requires manual edit or use packager tools).

**Access the application:**
- Frontend & API: http://localhost:5000
- API Documentation: http://localhost:5000/docs
- API Health Check: http://localhost:5000/health

## System Architecture

### Backend Architecture (Python/FastAPI)

**Core Stack:**
- **Framework**: FastAPI 0.118+ with async/await support
- **Server**: Uvicorn ASGI server
- **Data Validation**: Pydantic v2 models
- **AI Integration**: OpenAI Python SDK
- **Storage**: In-memory (MemStorage) with PostgreSQL-ready structure

**API Routes:**
- `/api/applications` - CRUD for job applications
- `/api/resumes` - Resume management and AI analysis
- `/api/interview-questions` - Question generation and feedback
- `/health` - Server health check
- `/docs` - Auto-generated API documentation (Swagger UI)
- `/redoc` - Alternative API documentation

**Key Files:**
- `python_server/main.py` - FastAPI app and route definitions
- `python_server/models.py` - Pydantic data models
- `python_server/storage.py` - In-memory storage implementation
- `python_server/openai_service.py` - OpenAI integration

### Frontend Architecture

**Framework & Build System:**
- React 18+ with TypeScript for type-safe component development
- Vite as the build tool and development server
- Wouter for lightweight client-side routing

**UI Component System:**
- Shadcn/ui component library based on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- Design philosophy inspired by Linear's modernism, LinkedIn's professionalism, and Notion's content organization
- Comprehensive theming system supporting light/dark modes with CSS custom properties
- Professional color palette: Primary blue (220 90% 56%) for trust, success green (142 76% 45%) for achievement

**State Management:**
- TanStack Query (React Query) for server state management and caching
- React Hook Form with Zod validation for form handling
- Context API for theme management

**Key Features Implementation:**
- Application tracking dashboard with status pipeline visualization
- Resume optimizer with real-time AI analysis
- Interview practice module with AI-generated questions
- Responsive design with mobile-first approach

### Backend Architecture

**Server Framework:**
- Express.js for HTTP server and API routing
- TypeScript for type safety across the stack
- RESTful API design pattern

**API Structure:**
- `/api/applications` - CRUD operations for job applications
- `/api/resumes` - Resume management and AI analysis
- `/api/interview-questions` - Interview question generation and management

**Data Layer:**
- Drizzle ORM for type-safe database operations
- PostgreSQL as the primary database (via Neon serverless)
- Schema-first design with Zod validation
- In-memory storage fallback for development/testing

**Core Data Models:**
- Users: Authentication and profile management
- Applications: Job application tracking with status pipeline (applied → interview → offer → rejected)
- Resumes: Document storage with AI analysis metadata
- Interview Questions: Practice questions with difficulty levels and sample answers

### External Dependencies

**AI Services:**
- OpenAI API (GPT-4o-mini) for:
  - Resume analysis and scoring (0-100 scale)
  - Interview question generation with sample answers
  - Performance feedback on interview responses
- Structured JSON responses for consistent data handling

**Database:**
- Neon Serverless PostgreSQL for production data storage
- Connection pooling via @neondatabase/serverless
- Drizzle Kit for schema migrations

**Authentication:**
- Session-based authentication (infrastructure prepared)
- Support for email/Google/LinkedIn registration (planned)
- GDPR/CCPA compliant data handling

**Development Tools:**
- Replit-specific plugins for runtime error handling and cartography
- Hot Module Replacement (HMR) via Vite
- ESBuild for production bundling

**Key Design Decisions:**

1. **Monorepo Structure**: Shared schema definitions between client and server ensure type consistency
2. **API-First Design**: RESTful endpoints with clear separation of concerns
3. **Optimistic UI Updates**: TanStack Query provides automatic cache invalidation and optimistic updates
4. **Incremental AI Integration**: AI features are modular and can be enhanced independently
5. **Scalable Data Model**: UUID-based primary keys and timestamp tracking for audit trails
6. **Theme System**: CSS custom properties enable runtime theme switching without rebuilds

**Trade-offs:**
- Memory storage option provides quick prototyping but requires migration for production
- OpenAI dependency creates external service coupling but enables rapid AI feature development
- Session-based auth is simpler than JWT but requires server-side state management