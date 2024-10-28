using System.Collections;
using System.Collections.Generic;
using System.Reflection;
using Abp.Runtime.Session;
using Abp.Timing.Timezone;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.House_services.Dtos;
using KDScheduler.Dto;
using KDScheduler.Storage;

namespace KDScheduler.House_services.Exporting
{
    public class House_serviceExcelExporter : MiniExcelExcelExporterBase, IHouse_serviceExcelExporter
    {
        private readonly ITimeZoneConverter _timeZoneConverter;
        private readonly IAbpSession _abpSession;
        private readonly IPropertyInfoHelper _propertyInfoHelper;

        public House_serviceExcelExporter(
            ITimeZoneConverter timeZoneConverter,
            IAbpSession abpSession,
            ITempFileCacheManager tempFileCacheManager, IPropertyInfoHelper propertyInfoHelper) :
    base(tempFileCacheManager)
        {
            _timeZoneConverter = timeZoneConverter;
            _abpSession = abpSession;
            _propertyInfoHelper = propertyInfoHelper;
        }

        public FileDto ExportToFile(List<GetHouse_serviceForViewDto> house_service, List<string> selectedColumns)
        {

            var items = new List<Dictionary<string, object>>();

            foreach (var house_serviceForViewDto in house_service)
            {
                var item = house_serviceForViewDto.House_service;

                if (selectedColumns is { Count: 0 })
                {
                    break;
                }

                var rowItem = new Dictionary<string, object>();

                foreach (var selectedColumn in selectedColumns)
                {
                    // if the property is found, it will be added to the list of items
                    if (typeof(House_serviceDto).GetProperty(selectedColumn) is { } property)
                    {
                        rowItem.Add(property.Name, _propertyInfoHelper.GetConvertedPropertyValue(property, item, HandleLists) ?? string.Empty);
                    }
                }

                items.Add(rowItem);
            }

            return CreateExcelPackage("House_serviceList.xlsx", items);

        }

        private static string? HandleLists(PropertyInfo property, object item)
        {
            var propertyType = property.PropertyType;

            if (!typeof(IEnumerable).IsAssignableFrom(propertyType) &&
                !propertyType.IsGenericType &&
                propertyType.GetGenericTypeDefinition() != typeof(List<>))
            {
            }

            var genericType = propertyType.GetGenericArguments()[0];

            // You can change the way the list is handled here
            return string.Empty;
        }

    }
}