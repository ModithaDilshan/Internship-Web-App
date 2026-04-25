namespace SalesOrderApp.Application.DTOs;

public class SalesOrderDetailDto
{
    public int Id { get; set; }
    
    public int SalesOrderId { get; set; }
    
    public int ItemId { get; set; }
    public string? ItemCode { get; set; } // For display
    public string? ItemDescription { get; set; } // For display
    
    public string? Note { get; set; }
    public int Quantity { get; set; }
    public decimal Price { get; set; } 
    public decimal Tax { get; set; } 
    
    public decimal ExclAmount { get; set; }
    public decimal TaxAmount { get; set; }
    public decimal InclAmount { get; set; }
}
