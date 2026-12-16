import { Directive, HostAttributeToken, inject } from '@angular/core';
import { NgControl } from '@angular/forms';

/**
 * Tells screen readers that a form field is invalid, and where to find its hint and error message.
 *
 * Import this directive in a component with a form. It then works on every input and textarea with a
 * formControlName and an id, because of the selector below. The ids belong to FormField (form-field.ts).
 */
@Directive({
  selector: 'input[formControlName][id], textarea[formControlName][id]',
  host: {
    '[attr.aria-invalid]': 'ngControl.invalid && ngControl.touched ? true : null',
    '[attr.aria-describedby]': 'id + "-hint " + id + "-error"',
  },
})
export class AccessibleField {
  protected readonly ngControl = inject(NgControl);
  protected readonly id = inject(new HostAttributeToken('id'));
}
