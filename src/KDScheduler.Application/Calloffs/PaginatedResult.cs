using System.Collections.Generic;

namespace KDScheduler.Calloffs
{
    public class PaginatedResult<T>
    {
        public int TotalCount { get; set; }
        public List<T> Data { get; set; }
    }

}
