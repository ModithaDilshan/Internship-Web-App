using Microsoft.EntityFrameworkCore;
using SalesOrderApp.Domain.Entities;

namespace SalesOrderApp.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Customer> Customers { get; set; } = null!;
    public DbSet<Item> Items { get; set; } = null!;
    public DbSet<SalesOrder> SalesOrders { get; set; } = null!;
    public DbSet<SalesOrderDetail> SalesOrderDetails { get; set; } = null!;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Configure Precision for decimals
        modelBuilder.Entity<Item>().Property(i => i.Price).HasColumnType("decimal(18,2)");
        modelBuilder.Entity<Item>().Property(i => i.TaxRate).HasColumnType("decimal(18,2)");

        modelBuilder.Entity<SalesOrder>().Property(o => o.TotalExcl).HasColumnType("decimal(18,2)");
        modelBuilder.Entity<SalesOrder>().Property(o => o.TotalTax).HasColumnType("decimal(18,2)");
        modelBuilder.Entity<SalesOrder>().Property(o => o.TotalIncl).HasColumnType("decimal(18,2)");

        modelBuilder.Entity<SalesOrderDetail>().Property(d => d.Price).HasColumnType("decimal(18,2)");
        modelBuilder.Entity<SalesOrderDetail>().Property(d => d.Tax).HasColumnType("decimal(18,2)");
        modelBuilder.Entity<SalesOrderDetail>().Property(d => d.ExclAmount).HasColumnType("decimal(18,2)");
        modelBuilder.Entity<SalesOrderDetail>().Property(d => d.TaxAmount).HasColumnType("decimal(18,2)");
        modelBuilder.Entity<SalesOrderDetail>().Property(d => d.InclAmount).HasColumnType("decimal(18,2)");

        // Setup Relationships
        modelBuilder.Entity<SalesOrderDetail>()
            .HasOne(d => d.SalesOrder)
            .WithMany(o => o.Details)
            .HasForeignKey(d => d.SalesOrderId)
            .OnDelete(DeleteBehavior.Cascade);
            
        modelBuilder.Entity<SalesOrderDetail>()
            .HasOne(d => d.Item)
            .WithMany()
            .HasForeignKey(d => d.ItemId)
            .OnDelete(DeleteBehavior.Restrict);

        // Seed some initial data
        modelBuilder.Entity<Customer>().HasData(
            new Customer { Id = 1, Name = "Acme Corp", Address1 = "123 Main St", Suburb = "Springfield", State = "IL", PostCode = "62701" },
            new Customer { Id = 2, Name = "Globex", Address1 = "456 Oak Ave", Suburb = "Shelbyville", State = "IL", PostCode = "62565" },
            new Customer { Id = 3, Name = "Initech", Address1 = "789 Pine Rd", Suburb = "Austin", State = "TX", PostCode = "73301" }
        );

        modelBuilder.Entity<Item>().HasData(
            new Item { Id = 1, Code = "ITM-001", Description = "Widget A", Price = 10.00m, TaxRate = 10.0m },
            new Item { Id = 2, Code = "ITM-002", Description = "Widget B", Price = 25.50m, TaxRate = 10.0m },
            new Item { Id = 3, Code = "ITM-003", Description = "Super Widget", Price = 100.00m, TaxRate = 10.0m }
        );
    }
}
