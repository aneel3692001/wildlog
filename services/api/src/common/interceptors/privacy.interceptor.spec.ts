import { PrivacyInterceptor } from './privacy.interceptor';
import { of } from 'rxjs';
import { ExecutionContext, CallHandler } from '@nestjs/common';

describe('PrivacyInterceptor', () => {
  let interceptor: PrivacyInterceptor;

  beforeEach(() => {
    interceptor = new PrivacyInterceptor();
  });

  it('should be defined', () => {
    expect(interceptor).toBeDefined();
  });

  it('should strip raw coordinates from an object', async () => {
    const data = {
      id: '123',
      species: 'Tiger',
      rawLat: 22.1,
      rawLng: 80.2,
      rawPoint: 'something',
      nested: {
        raw_lat: 11.1,
        safe: 'data'
      }
    };

    const callHandler: CallHandler = {
      handle: () => of(data),
    };

    const result = await interceptor.intercept({} as ExecutionContext, callHandler).toPromise();

    expect(result.rawLat).toBeUndefined();
    expect(result.rawLng).toBeUndefined();
    expect(result.rawPoint).toBeUndefined();
    expect(result.nested.raw_lat).toBeUndefined();
    expect(result.nested.safe).toBe('data');
    expect(result.species).toBe('Tiger');
  });

  it('should strip raw coordinates from an array', async () => {
    const data = [
      { id: '1', rawLat: 10 },
      { id: '2', raw_lat: 20 }
    ];

    const callHandler: CallHandler = {
      handle: () => of(data),
    };

    const result = await interceptor.intercept({} as ExecutionContext, callHandler).toPromise();

    expect(result[0].rawLat).toBeUndefined();
    expect(result[1].raw_lat).toBeUndefined();
    expect(result[0].id).toBe('1');
  });
});
