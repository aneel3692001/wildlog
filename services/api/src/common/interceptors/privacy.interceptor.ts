import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class PrivacyInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => this.stripSensitiveFields(data)),
    );
  }

  private stripSensitiveFields(data: any): any {
    if (!data || typeof data !== 'object') return data;

    // Do not attempt to strip if it's a Date or other non-plain object that shouldn't be recursed
    if (data instanceof Date || Buffer.isBuffer(data)) return data;

    if (Array.isArray(data)) {
      return data.map((item) => this.stripSensitiveFields(item));
    }

    // Strict removal of raw coordinate and boundary fields
    const sensitiveFields = [
      'rawLat', 'rawLng', 'rawPoint', 
      'raw_lat', 'raw_lng', 'raw_point',
      'boundary', 'location', 'geometry'
    ];
    
    // Check if this object contains any sensitive fields
    const hasSensitive = sensitiveFields.some(field => field in data);
    
    if (hasSensitive) {
      const sanitized = { ...data };
      for (const field of sensitiveFields) {
        delete sanitized[field];
      }
      // Recurse on remaining fields
      for (const key in sanitized) {
        sanitized[key] = this.stripSensitiveFields(sanitized[key]);
      }
      return sanitized;
    }

    // If no sensitive fields at this level, still check children for potential leaks in relations
    const processed = { ...data };
    for (const key in processed) {
      if (processed[key] && typeof processed[key] === 'object') {
        processed[key] = this.stripSensitiveFields(processed[key]);
      }
    }
    return processed;
  }
}
