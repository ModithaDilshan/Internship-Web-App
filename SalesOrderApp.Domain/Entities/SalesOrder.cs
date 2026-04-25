using System;
using System.Collections.Generic;

namespace SalesOrderApp.Domain.Entities;

public class SalesOrder
{
    public int Id { get; set; }
    public int CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;
    
    public string InvoiceNo { get; set; } = string.Empty;
    public DateTime InvoiceDate { get; set; }
    public string? ReferenceNo { get; set; }
    public string? Note { get; set; }
    
    public decimal TotalExcl { get; set; }
    public decimal TotalTax { get; set; }
    public decimal TotalIncl { get; set; }
    
    public ICollection<SalesOrderDetail> Details { get; set; } = new List<SalesOrderDetail>();
}
