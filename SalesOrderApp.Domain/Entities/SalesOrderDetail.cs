namespace SalesOrderApp.Domain.Entities;

public class SalesOrderDetail
{
    public int Id { get; set; }
    
    public int SalesOrderId { get; set; }
    public SalesOrder SalesOrder { get; set; } = null!;
    
    public int ItemId { get; set; }
    public Item Item { get; set; } = null!;
    
    public string? Note { get; set; }
    public int Quantity { get; set; }
    public decimal Price { get; set; } // Storing price at time of order
    public decimal Tax { get; set; } // Tax rate at time of order
    
    public decimal ExclAmount { get; set; }
    public decimal TaxAmount { get; set; }
    public decimal InclAmount { get; set; }
}
