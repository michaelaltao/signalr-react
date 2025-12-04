using Microsoft.AspNetCore.Mvc;
using WebAssessment.Models;
using WebAssessment.ViewModels;

namespace WebAssessment.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MarketController : ControllerBase
{
    private readonly MarketCache _marketCache;

    public MarketController(MarketCache marketCache)
    {
        _marketCache = marketCache;
    }

    [HttpGet("items")]
    public IActionResult GetItems()
    {
        try
        {
            lock (_marketCache.CacheLock)
            {
                var items = _marketCache.ShopItems
                    .Select(ShopItemDto.FromShopItem)
                    .ToList();
                return Ok(items);
            }
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message, stackTrace = ex.StackTrace });
        }
    }
}
