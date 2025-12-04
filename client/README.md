# Market Grid Client

React client application for displaying real-time market data using AG Grid and SignalR.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Features

- Real-time market data updates via SignalR
- Incremental row-level updates (no full table refresh)
- Filtering and sorting by item type (Description field)
- High-performance grid using AG Grid Community Edition
- Optimized for handling large numbers of updates

## Backend Requirements

The backend API should be running on `http://localhost:5170` (or configure the proxy in `vite.config.js`).

The backend provides:
- REST API: `GET /api/market/items` - Initial data load
- SignalR Hub: `/marketHub` - Real-time updates

