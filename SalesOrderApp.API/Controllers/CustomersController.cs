using AutoMapper;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SalesOrderApp.Application.DTOs;
using SalesOrderApp.Infrastructure.Data;

namespace SalesOrderApp.API.Controllers;

[ApiController]
[Route("api/[controller]")] // Maps to /api/customers
public class CustomersController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IMapper _mapper;

    public CustomersController(AppDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    // GET: api/customers
    // Retrieves a list of all customers to populate the dropdown on Screen 1
    [HttpGet]
    public async Task<ActionResult<IEnumerable<CustomerDto>>> GetCustomers()
    {
        var customers = await _context.Customers.ToListAsync();
        return Ok(_mapper.Map<IEnumerable<CustomerDto>>(customers));
    }

    // GET: api/customers/5
    // Fetches a single customer (Not strictly required for the UI, but good practice)
    [HttpGet("{id}")]
    public async Task<ActionResult<CustomerDto>> GetCustomer(int id)
    {
        var customer = await _context.Customers.FindAsync(id);
        if (customer == null) return NotFound();
        return Ok(_mapper.Map<CustomerDto>(customer));
    }
}
