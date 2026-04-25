using System;
using System.Collections.Generic;

namespace SalesOrderApp.Application.DTOs;

public class SalesOrderDto
{
    public int Id { get; set; }
    public int CustomerId { get; set; }
    public string? CustomerName { get; set; } // for display in lists
    
    public string InvoiceNo { get; set; } = string.Empty;
    public DateTime InvoiceDate { get; set; }
    public string? ReferenceNo { get; set; }
    public string? Note { get; set; }
    
    public decimal TotalExcl { get; set; }
    public decimal TotalTax { get; set; }
    public decimal TotalIncl { get; set; }
    
    public List<SalesOrderDetailDto> Details { get; set; } = new();
}
