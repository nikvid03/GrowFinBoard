# FinBoard - Customizable Finance Dashboard

Deployed live link : https://growwassign.netlify.app/

A real-time finance monitoring dashboard that allows users to build their own customizable widgets for tracking stocks, market data, and financial performance.

![FinBoard](https://img.shields.io/badge/version-1.0.0-blue)
![React](https://img.shields.io/badge/React-19.2.0-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6.3-3178C6?logo=typescript)
![Express](https://img.shields.io/badge/Express-4.21.2-000000?logo=express)



## Features

### Widget Management System
- **Add Widgets**: Create new finance data widgets with multiple types
  - **Price Cards**: Real-time stock price cards with change indicators
  - **Charts**: Interactive price history charts (Area, Line, Bar)
  - **Market Table**: Searchable, filterable table of market data
- **Remove Widgets**: Easy deletion of widgets from the dashboard
- **Drag & Drop**: Rearrange widget positions with intuitive drag-and-drop
- **Widget Configuration**: Customize each widget's symbol, title, and display options

### API Integration & Data Handling
- **Alpha Vantage Integration**: Real-time financial data from Alpha Vantage API
- **Mock Data Mode**: Development mode with simulated real-time data
- **Server-Side Caching**: 5-minute cache to optimize API calls and reduce rate limiting
- **Intelligent Data Mapping**: Flexible handling of various API response formats
- **Real-time Updates**: Automatic data refresh with React Query (30s for quotes, 5min for charts)

### User Interface & Experience
- **Customizable Widgets**: Editable titles and configurable metrics
- **Responsive Design**: Fully responsive layout supporting all screen sizes
- **Loading & Error States**: Comprehensive handling of all data states
- **Dark/Light Theme**: Dynamic theme switching with persistent preferences
- **Professional Design**: Modern fintech aesthetic with glassmorphism effects

### Data Persistence
- **Browser Storage**: All configurations persist across sessions via Zustand
- **State Recovery**: Complete dashboard restoration on page refresh
- **Export/Import**: Download and restore dashboard configurations as JSON

## Tech Stack

### Frontend
- **Framework**: React 19.2 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: Zustand with localStorage persistence
- **Data Fetching**: TanStack Query (React Query) for caching and real-time updates
- **UI Components**: Radix UI primitives with custom styling
- **Styling**: Tailwind CSS v4 with custom design tokens
- **Charts**: Recharts for data visualization
- **Drag & Drop**: DnD Kit for widget management

### Backend
- **Server**: Express.js with TypeScript
- **API Proxy**: Server-side caching and rate limiting
- **Build Tool**: Vite for fast development and optimized builds

### Data Sources
- **Alpha Vantage API**: Real-time and historical stock data
- **Mock API**: Development mode with simulated data

## Getting Started

### Prerequisites
- Node.js 20.x or higher
- Alpha Vantage API key (free tier available at [alphavantage.co](https://www.alphavantage.co))

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd finboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API Key**
   - Get a free API key from [Alpha Vantage](https://www.alphavantage.co/support/#api-key)
   - The app is pre-configured with a demo key, but you can add your own via the Settings dialog

### Development

```bash
# Start the full-stack development server
npm run dev

# Start only the frontend (client)
npm run dev:client
```

The application will be available at `http://localhost:5000`

### Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

## Usage Guide

### Getting Started
1. **Launch the App**: Open `http://localhost:5000` in your browser
2. **Data Source**: Click the Settings icon to choose between Mock Data or Alpha Vantage API
3. **Add Widgets**: Click the "+ Add Widget" button and select a widget type
4. **Customize**: Click "Customize" to enter edit mode and drag widgets around

### Widget Types

#### Price Card
- Displays real-time stock price with change percentage
- Shows volume and market cap
- Color-coded gain/loss indicators
- Auto-refreshes every 30 seconds

#### Chart Widget
- Interactive area/line/bar charts
- Time intervals: 1 Week, 1 Month, 1 Year
- Smooth animations and tooltips
- Cached data for better performance

#### Market Table
- Searchable table of multiple stocks
- Real-time price updates
- Sortable columns
- Compact view with key metrics

### Configuration

#### Export/Import Dashboard
1. Click the download icon in the header
2. Select "Export Config" to save your layout
3. Select "Import Config" to restore a saved layout

#### API Settings
1. Click the Settings icon (sliders)
2. Choose between Mock Data or Alpha Vantage
3. Enter your API key if using Alpha Vantage
4. Save to apply changes

### API Rate Limits
- **Alpha Vantage Free Tier**: 5 calls/minute, 500 calls/day
- **Server Cache**: 5-minute TTL reduces API calls
- **React Query Cache**: Client-side caching for faster responses

## Architecture

### Folder Structure
```
finboard/
├── client/                 # Frontend application
│   ├── src/
│   │   ├── components/    # React components
│   │   │   ├── dashboard/ # Dashboard-specific components
│   │   │   ├── layout/    # Layout components (Header, etc.)
│   │   │   └── ui/        # Reusable UI components (Shadcn)
│   │   ├── hooks/         # Custom React hooks
│   │   ├── lib/           # Utilities and API clients
│   │   ├── pages/         # Page components
│   │   ├── store/         # Zustand store
│   │   ├── App.tsx        # App root with routing
│   │   └── index.css      # Global styles and theme
│   └── index.html         # HTML entry point
├── server/                # Backend application
│   ├── routes.ts          # API routes and proxy
│   ├── storage.ts         # Storage interface (unused for now)
│   ├── index.ts           # Express server setup
│   └── vite.ts            # Vite dev server integration
├── shared/                # Shared types and schemas
│   └── schema.ts          # Data models
└── package.json           # Dependencies and scripts
```

### Key Design Decisions

1. **No Database**: Financial data comes from external APIs, configuration stored in browser
2. **Server Proxy**: Backend caches API responses to reduce rate limiting
3. **React Query**: Intelligent caching and automatic background refetching
4. **Zustand**: Lightweight state management with persistence
5. **Modular Architecture**: Clear separation between UI, state, and data layers

## API Endpoints

### Backend Proxy Routes

#### Get Quote
```
GET /api/quote/:symbol?apiKey=YOUR_API_KEY
```
Returns real-time stock quote data.

#### Get Chart Data
```
GET /api/chart/:symbol?apiKey=YOUR_API_KEY
```
Returns historical daily price data.

#### Search Symbols
```
GET /api/search?keywords=QUERY&apiKey=YOUR_API_KEY
```
Search for stock symbols by keyword.

#### Health Check
```
GET /api/health
```
Returns server status and cache statistics.

## Performance Optimizations

1. **Server-Side Caching**: 5-minute cache for all API responses
2. **React Query**: Automatic deduplication and background refetching
3. **Code Splitting**: Lazy loading for optimal bundle size
4. **Memoization**: Optimized re-renders with proper React patterns
5. **Responsive Images**: Optimized asset loading

## Browser Support
- Chrome/Edge (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)

## Future Enhancements

- [ ] WebSocket integration for true real-time updates
- [ ] Portfolio tracking and performance analytics
- [ ] Alerts and notifications
- [ ] Multi-user support with authentication
- [ ] Database persistence for watchlists
- [ ] More chart types (Candlestick, etc.)
- [ ] Dashboard templates
- [ ] Mobile app

## Contributing
Contributions are welcome! Please feel free to submit a Pull Request.

## License
MIT License - feel free to use this project for learning or commercial purposes.

## Acknowledgments
- [Alpha Vantage](https://www.alphavantage.co) for financial data API
- [Shadcn/ui](https://ui.shadcn.com) for beautiful UI components
- [Recharts](https://recharts.org) for charting library
- [TanStack Query](https://tanstack.com/query) for data synchronization

---

Built with ❤️ using React, TypeScript, and Express
