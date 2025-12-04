using Microsoft.AspNetCore.SignalR;

namespace WebAssessment.Hubs;

public class MarketHub : Hub
{
    // SignalR hub for broadcasting market data updates
    // Clients will connect to this hub to receive real-time updates
}
