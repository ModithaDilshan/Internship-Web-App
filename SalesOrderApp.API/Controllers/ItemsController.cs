using AutoMapper;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SalesOrderApp.Application.DTOs;
using SalesOrderApp.Infrastructure.Data;

namespace SalesOrderApp.API.Controllers;

[ApiController]
[Route("api/[controller]")] // Maps to /api/items
public class ItemsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IMapper _mapper;

    public ItemsController(AppDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    // GET: api/items
    // Retrieves a list of all items to populate the item dropdowns on Screen 1
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ItemDto>>> GetItems()
    {
        var items = await _context.Items.ToListAsync();
        return Ok(_mapper.Map<IEnumerable<ItemDto>>(items));
    }
}
