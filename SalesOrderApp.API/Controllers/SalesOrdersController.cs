using AutoMapper;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SalesOrderApp.Application.DTOs;
using SalesOrderApp.Domain.Entities;
using SalesOrderApp.Infrastructure.Data;

namespace SalesOrderApp.API.Controllers;

[ApiController]
[Route("api/[controller]")] // Routes to /api/salesorders
public class SalesOrdersController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IMapper _mapper;

    // Dependency Injection: Inject DbContext for database access and AutoMapper for DTO mapping
    public SalesOrdersController(AppDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    // GET: api/salesorders
    // Fetches all sales orders for the dashboard (Screen 2)
    [HttpGet]
    public async Task<ActionResult<IEnumerable<SalesOrderDto>>> GetSalesOrders()
    {
        var orders = await _context.SalesOrders
            .Include(o => o.Customer) // Eager load customer data so we can display the customer name
            .OrderByDescending(o => o.InvoiceDate) // Show newest orders first
            .ToListAsync();
            
        // Map the database entities to DTOs before sending to the frontend
        return Ok(_mapper.Map<IEnumerable<SalesOrderDto>>(orders));
    }

    // GET: api/salesorders/5
    // Fetches a single sales order along with all its line items for editing (Screen 1)
    [HttpGet("{id}")]
    public async Task<ActionResult<SalesOrderDto>> GetSalesOrder(int id)
    {
        var order = await _context.SalesOrders
            .Include(o => o.Customer) // Load customer header
            .Include(o => o.Details) // Load the line items (grid)
                .ThenInclude(d => d.Item) // Load the actual product info for each line item
            .FirstOrDefaultAsync(o => o.Id == id);

        if (order == null) return NotFound();
        return Ok(_mapper.Map<SalesOrderDto>(order));
    }

    // POST: api/salesorders
    // Creates a new sales order with multiple line items
    [HttpPost]
    public async Task<ActionResult<SalesOrderDto>> CreateSalesOrder(SalesOrderDto orderDto)
    {
        // Map incoming DTO to our Domain Entity
        var order = _mapper.Map<SalesOrder>(orderDto);
        
        // Ensure customer exists in the database
        var customer = await _context.Customers.FindAsync(order.CustomerId);
        if (customer == null) return BadRequest("Invalid Customer");

        // EF Core automatically handles inserting the main order and all child 'Details'
        _context.SalesOrders.Add(order);
        await _context.SaveChangesAsync(); // Commit to SQL Server

        // Reload the order with all its related data (Customer, Items) so we can return a complete object
        var createdOrder = await _context.SalesOrders
            .Include(o => o.Customer)
            .Include(o => o.Details)
                .ThenInclude(d => d.Item)
            .FirstOrDefaultAsync(o => o.Id == order.Id);

        // Return a 201 Created status with the newly created order
        return CreatedAtAction(nameof(GetSalesOrder), new { id = order.Id }, _mapper.Map<SalesOrderDto>(createdOrder));
    }

    // PUT: api/salesorders/5
    // Updates an existing sales order (Screen 1 Edit Mode)
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateSalesOrder(int id, SalesOrderDto orderDto)
    {
        if (id != orderDto.Id) return BadRequest(); // Security check

        var existingOrder = await _context.SalesOrders
            .Include(o => o.Details)
            .FirstOrDefaultAsync(o => o.Id == id);

        if (existingOrder == null) return NotFound();

        // Use AutoMapper to map the updated properties from DTO over the existing tracked entity
        _mapper.Map(orderDto, existingOrder);

        // Update line items: For simplicity in this assignment, we remove all old items and add the new ones
        // In a complex app, we would match IDs to update existing lines, delete removed ones, and add new ones
        _context.SalesOrderDetails.RemoveRange(existingOrder.Details);
        existingOrder.Details = _mapper.Map<List<SalesOrderDetail>>(orderDto.Details);

        try
        {
            await _context.SaveChangesAsync(); // Commit updates to SQL Server
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!OrderExists(id)) return NotFound();
            throw;
        }

        return NoContent(); // Success, no data returned
    }

    // DELETE: api/salesorders/5
    // Removes a sales order from the database
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteSalesOrder(int id)
    {
        var order = await _context.SalesOrders.FindAsync(id);
        if (order == null) return NotFound();

        _context.SalesOrders.Remove(order);
        await _context.SaveChangesAsync(); // Cascading delete will remove SalesOrderDetails automatically

        return NoContent();
    }

    private bool OrderExists(int id)
    {
        return _context.SalesOrders.Any(e => e.Id == id);
    }
}
