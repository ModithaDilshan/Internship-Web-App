namespace SalesOrderApp.Domain.Entities;

public class Item
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public decimal TaxRate { get; set; } // Percentage e.g., 10 for 10%
}
