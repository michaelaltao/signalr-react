using System.Collections.ObjectModel;
using Microsoft.AspNetCore.SignalR;
using WebAssessment.Hubs;
using WebAssessment.Models;
using WebAssessment.Simulator;

namespace WebAssessment.ViewModels;

// MarketCache maintains the current state of shop items and broadcasts changes via SignalR
public class MarketCache
{
    private readonly IMarketSimulator _marketSimulator;
    private readonly IHubContext<MarketHub> _hubContext;

    public readonly ObservableCollection<ShopItem> ShopItems;
    public object CacheLock = new object();

    public MarketCache(IMarketSimulator marketSimulator, IHubContext<MarketHub> hubContext)
    {
        _marketSimulator = marketSimulator;
        _hubContext = hubContext;
        ShopItems = new ObservableCollection<ShopItem>(_marketSimulator.GetShopItems(1000)); //1000 items
        _marketSimulator.ShopItemChanged += OnShopItemChanged;
    }

    private void OnShopItemChanged(object? sender, ShopItemChangedEventArgs eventArgs)
    {
        var updatedItems = UpdateChangedItems(eventArgs.NewValues, eventArgs.DeletedIds);

        // Broadcast incremental updates via SignalR (fire and forget)
        if (updatedItems.Updated.Count > 0 || updatedItems.Deleted.Count > 0)
        {
            _ = Task.Run(async () =>
            {
                try
                {
                    await _hubContext.Clients.All.SendAsync(
                        "MarketDataUpdated",
                        new
                        {
                            updated = updatedItems
                                .Updated.Select(ShopItemDto.FromShopItem)
                                .ToList(),
                            deleted = updatedItems.Deleted,
                        }
                    );
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"Error broadcasting SignalR message: {ex}");
                }
            });
        }
    }

    private (List<ShopItem> Updated, List<long> Deleted) UpdateChangedItems(
        List<ShopItem> newValues,
        List<long> deletedIds
    )
    {
        List<ShopItem> updatedItems = new();
        List<long> deletedItems = new();

        lock (CacheLock)
        {
            var newIds = newValues.ToDictionary(x => x.Id);
            var deleteIdSet = deletedIds.ToHashSet();
            int count = ShopItems.Count;
            for (int i = count - 1; i >= 0; i--)
            {
                var item = ShopItems[i];
                if (newIds.Remove(item.Id, out var newItem))
                {
                    ShopItems[i] = newItem;
                    updatedItems.Add(newItem);
                }
                else if (deleteIdSet.Remove(item.Id))
                {
                    ShopItems.RemoveAt(i);
                    deletedItems.Add(item.Id);
                }
            }
            foreach (var newItem in newIds.Values)
            {
                ShopItems.Add(newItem);
                updatedItems.Add(newItem);
            }
        }

        return (updatedItems, deletedItems);
    }
}
