using System.Collections.Generic;
using Microsoft.AspNetCore.Authentication.JwtBearer;

namespace KDScheduler.Web.Authentication.JwtBearer
{
    public class AsyncJwtBearerOptions : JwtBearerOptions
    {
        public readonly List<IAsyncSecurityTokenValidator> AsyncSecurityTokenValidators;
        
        private readonly KDSchedulerAsyncJwtSecurityTokenHandler _defaultAsyncHandler = new KDSchedulerAsyncJwtSecurityTokenHandler();

        public AsyncJwtBearerOptions()
        {
            AsyncSecurityTokenValidators = new List<IAsyncSecurityTokenValidator>() {_defaultAsyncHandler};
        }
    }

}
