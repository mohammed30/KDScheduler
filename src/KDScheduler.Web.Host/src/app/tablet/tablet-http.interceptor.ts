import { Injectable } from '@angular/core';
import { 
  HttpRequest, 
  HttpHandler, 
  HttpEvent, 
  HttpInterceptor 
} from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * Interceptor to ensure all tablet API calls use tenant ID 1
 */
@Injectable()
export class TabletHttpInterceptor implements HttpInterceptor {
  constructor() {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // Only intercept API calls (those that go to our backend service)
    if (request.url.includes('/api/services/app/')) {
      // Set the tenant ID cookie to 1 for tablet
      abp.multiTenancy.setTenantIdCookie(1);
      
      // Clone the request and add the tenant ID header
      request = request.clone({
        headers: request.headers.set(abp.multiTenancy.tenantIdCookieName, '1')
      });
    }
    
    return next.handle(request);
  }
} 