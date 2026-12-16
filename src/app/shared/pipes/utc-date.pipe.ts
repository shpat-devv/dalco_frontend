import { LOCALE_ID, Pipe, PipeTransform, inject } from '@angular/core';
import { formatDate } from '@angular/common';

/**
 * Shows a date from the backend in the time zone of the user: {{ project.updatedAt | utcDate }}
 *
 * The backend sends dates in UTC but often without the "Z" that says so. JavaScript would then read
 * them as local time and show the wrong hour. This pipe adds the "Z" when it is missing.
 */
@Pipe({ name: 'utcDate' })
export class UtcDatePipe implements PipeTransform {
  private readonly locale = inject(LOCALE_ID);

  transform(value: string, format = 'MMM d, y, HH:mm'): string {
    const hasTimeZone = /(Z|[+-]\d{2}:\d{2})$/.test(value);
    return formatDate(hasTimeZone ? value : `${value}Z`, format, this.locale);
  }
}
