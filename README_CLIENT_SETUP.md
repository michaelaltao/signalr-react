# Re-architected Market Grid Application

This project has been re-architected from a Blazor Server application to a client-side React application with a C# backend API.

## Architecture

### Backend (C#)
- **SignalR Hub** (`/marketHub`): Broadcasts incremental market data updates in real-time
- **REST API** (`/api/market/items`): Provides initial data load
- **MarketCache**: Maintains state and broadcasts changes via SignalR
- **MarketSimulator**: Generates market data (unchanged from original)

### Frontend (React)
- **React + Vite**: Modern React application with fast HMR
- **AG Grid Community**: High-performance grid component optimized for frequent updates
- **SignalR Client**: Real-time connection for incremental updates
- **Incremental Updates**: Row-level updates using AG Grid's transaction API

## Setup Instructions

### Backend Setup

1. Restore NuGet packages (if needed):
   - Right-click solution → "Restore NuGet Packages"
   - Or add the `nuget` folder as a package source in Visual Studio

2. Run the backend:
   ```bash
   cd WebAssessment
   dotnet run
   ```
   The API will be available at `http://localhost:5170` (or check `launchSettings.json`)

### Frontend Setup

1. Navigate to the client directory:
   ```bash
   cd client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   The React app will be available at `http://localhost:3000`

## Features

✅ Real-time/near real-time updates via SignalR  
✅ Incremental row-level updates (no full table refresh)  
✅ Filter and sort by item type (Description field)  
✅ High-performance grid optimized for frequent updates  
✅ Commercial-grade grid component (AG Grid Community Edition)

## Performance Testing

To test the grid's performance with high-frequency updates, you can modify `MarketSimulator.RefreshRateMilliseconds` in `WebAssessment/Simulator/MarketSimulator.cs`:

```csharp
public double RefreshRateMilliseconds { get; set; } = 100; // Lower = more updates
```

The grid uses AG Grid's transaction API which is optimized for handling large numbers of incremental updates efficiently.

## Technology Choices

- **SignalR**: Chosen for real-time bidirectional communication and automatic reconnection
- **AG Grid**: Chosen for its excellent performance with frequent updates and built-in filtering/sorting
- **React + Vite**: Modern, fast development experience
- **Incremental Updates**: Only changed data is transmitted and applied, minimizing network and rendering overhead

