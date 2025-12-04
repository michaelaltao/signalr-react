namespace WebAssessment.Models;

// DTO for API serialization
public class ShopItemDto
{
    public long Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime Updated { get; set; }
    public int BestBidPrice { get; set; }
    public int BestBidQuantity { get; set; }
    public int BestOfferPrice { get; set; }
    public int BestOfferQuantity { get; set; }

    public static ShopItemDto FromShopItem(ShopItem item)
    {
        return new ShopItemDto
        {
            Id = item.Id,
            Name = item.Name,
            Description = item.Description,
            Updated = item.Updated,
            BestBidPrice = item.BestBidPrice,
            BestBidQuantity = item.BestBidQuantity,
            BestOfferPrice = item.BestOfferPrice,
            BestOfferQuantity = item.BestOfferQuantity,
        };
    }
}
