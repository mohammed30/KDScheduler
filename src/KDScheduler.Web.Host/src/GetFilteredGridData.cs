using System;
using System.Linq;

namespace GetFilteredGridData
{
    public class GetFilteredGridData
    {
        public static void Main()
        {
            // ... existing code ...
            // Apply filtering
            string normalizedService = filterService.Replace(" ", string.Empty).Replace("-", string.Empty);
            
            // Parse the filterColor string to integer for RGB comparison
            int? filterColorInt = null;
            if (!string.IsNullOrEmpty(filterColor))
            {
                filterColorInt = int.Parse(filterColor);
            }

            query = query.Where(x =>
                x.Services.Any(s =>
                    s.service_name.Replace(" ", string.Empty).Replace("-", string.Empty) == normalizedService &&
                    (!filterColorInt.HasValue || s.ColourData.Any(c => c.rgb == filterColorInt.Value))
                )
            );
            // ... existing code ...
        }
    }
} 