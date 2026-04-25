using AutoMapper;
using SalesOrderApp.Application.DTOs;
using SalesOrderApp.Domain.Entities;

namespace SalesOrderApp.Application.Mappings;

public class MappingProfile : Profile
{
    public MappingProfile()
    {
        CreateMap<Customer, CustomerDto>().ReverseMap();
        CreateMap<Item, ItemDto>().ReverseMap();
        
        CreateMap<SalesOrder, SalesOrderDto>()
            .ForMember(dest => dest.CustomerName, opt => opt.MapFrom(src => src.Customer.Name))
            .ReverseMap()
            .ForMember(dest => dest.Customer, opt => opt.Ignore());

        CreateMap<SalesOrderDetail, SalesOrderDetailDto>()
            .ForMember(dest => dest.ItemCode, opt => opt.MapFrom(src => src.Item.Code))
            .ForMember(dest => dest.ItemDescription, opt => opt.MapFrom(src => src.Item.Description))
            .ReverseMap()
            .ForMember(dest => dest.Item, opt => opt.Ignore())
            .ForMember(dest => dest.SalesOrder, opt => opt.Ignore());
    }
}
