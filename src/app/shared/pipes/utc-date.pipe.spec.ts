import { TestBed } from '@angular/core/testing';
import { UtcDatePipe } from './utc-date.pipe';

describe('UtcDatePipe', () => {
  it('reads dates without a time zone as UTC', () => {
    const pipe = TestBed.runInInjectionContext(() => new UtcDatePipe());
    const withoutZone = pipe.transform('2026-12-15T09:55:32.8950528');

    expect(withoutZone).toBe(pipe.transform('2026-12-15T09:55:32.8950528Z'));
    expect(withoutZone).toBe(pipe.transform('2026-12-15T10:55:32.895+01:00'));
  });
});
