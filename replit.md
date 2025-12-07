# FinBoard - Customizable Finance Dashboard

## Overview

FinBoard is a real-time finance monitoring dashboard that enables users to create, customize, and arrange widgets for tracking stocks, market data, and financial performance. The application provides a flexible widget system with drag-and-drop functionality, supporting multiple data visualization types including price cards, interactive charts, and market data tables. Users can configure widgets with different stock symbols, switch between data providers (mock data, Alpha Vantage, or Finnhub), and persist their dashboard configurations across sessions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Tooling**
- React 19.2 with TypeScript for type-safe component development
- Vite as the build tool and development server, configured to serve from the `client` directory
- Wouter for lightweight client-side routing (minimal routing needs - primarily single-page)

**State Management Strategy**
- Zustand for global application state with localStorage persistence middleware
- State includes: widget configurations, edit mode, theme preferences, data source selection, and API availability status
- Each widget maintains its own configuration (symbol, interval, chart type, title, custom fields)
- Dashboard state automatically persists to browser storage and restores on page refresh

**Data Fetching & Caching**
- TanStack Query (React Query) for server state management and intelligent caching
- Custom query client configuration with selective refetching:
  - Stock quotes: 30-second refresh interval
  - Chart data: 5-minute refresh interval
  - API status checks on demand
- Fallback mechanism: attempts configured API source, falls back to mock data on failure

**UI Component System**
- Radix UI primitives provide accessible, unstyled component foundations
- Tailwind CSS v4 with custom design tokens for consistent styling
- Component library follows shadcn/ui patterns with extensive customization
- Design system includes dark/light theme support with CSS custom properties
- Glassmorphism effects and modern fintech aesthetic

**Widget System Architecture**
- Widget types: `card` (price display), `chart` (time series visualization), `table` (market data grid)
- DnD Kit for drag-and-drop widget reordering with sortable context
- Each widget wrapped in `WidgetWrapper` component handling:
  - Drag handles and sortable behavior
  - Edit/delete controls in edit mode
  - Consistent styling and loading states

**Data Visualization**
- Recharts library for responsive chart rendering
- Supports multiple chart types: line, area, and candlestick (configurable per widget)
- Date-based time series with configurable intervals (1D, 1W, 1M, 1Y)

### Backend Architecture

**Server Framework**
- Express.js REST API server
- Development mode uses Vite middleware for hot module replacement
- Production mode serves pre-built static assets from `dist/public`

**API Proxy Pattern**
- Backend acts as proxy to external financial data APIs, providing:
  - API key management (keys stored server-side via environment variables)
  - Request caching (5-minute TTL) to reduce rate limiting
  - Unified response format regardless of upstream provider
- Status endpoint (`/api/status`) reports which API providers are available based on configured keys

**Supported Data Providers**
- Alpha Vantage: Stock quotes, time series data, symbol search
- Finnhub: Real-time quotes, historical candles, symbol search
- Mock data: Development mode fallback with simulated market data

**Caching Strategy**
- In-memory cache (Map-based) with timestamp tracking
- 5-minute cache TTL balances freshness with API rate limits
- Cache key structure: `{provider}:{endpoint}:{symbol}`

### Data Storage Solutions

**Client-Side Persistence**
- Zustand persist middleware stores dashboard state in localStorage
- Persisted data includes:
  - Widget configurations and positions
  - Theme preference (light/dark)
  - Data source selection (mock/alphavantage/finnhub)
- No server-side database for dashboard configurations (client-only storage)

**Database Schema**
- Drizzle ORM configured for PostgreSQL (via `drizzle.config.ts`)
- Schema defined in `shared/schema.ts` includes minimal user table structure
- Database appears provisioned but not actively used in current implementation
- Database URL expected via `DATABASE_URL` environment variable

### Authentication & Authorization

**Current State**
- User schema exists (`users` table with username/password fields)
- No active authentication implementation in routes or frontend
- Storage layer includes user CRUD methods (in-memory fallback implementation)
- Authentication infrastructure prepared but not enforced

### External Dependencies

**Financial Data APIs**
- **Alpha Vantage API**: Real-time stock quotes, time series data, symbol search
  - Requires `ALPHA_VANTAGE_API_KEY` environment variable
  - Free tier has rate limits (5 requests/minute, 500 requests/day)
  - Endpoints: `/quote`, `/time-series`, `/search`

- **Finnhub API**: Alternative real-time market data provider
  - Requires `FINNHUB_API_KEY` environment variable
  - Provides quote, candle (OHLC), and search endpoints
  - Used as alternative/failover to Alpha Vantage

**Third-Party Services**
- Google Fonts: Inter (UI font) and JetBrains Mono (monospace)
- Replit-specific plugins for development environment integration

**Build & Deployment**
- esbuild bundles server code with selective dependency bundling (allowlist approach)
- Vite builds client SPA with code splitting and optimization
- Server dependencies bundled to reduce filesystem syscalls and improve cold start
- Build script (`script/build.ts`) orchestrates both client and server builds

**Asset Management**
- OpenGraph images for social sharing (PNG/JPG/JPEG supported)
- Custom Vite plugin updates meta tags with correct Replit deployment URLs
- Generated images stored in `attached_assets` directory
- Favicon and public assets served from `client/public`