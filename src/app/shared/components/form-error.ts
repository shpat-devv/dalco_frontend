import { Component, input } from '@angular/core';

/** The error box above the buttons of a form, for when the backend refused the form. */
@Component({
  selector: 'app-form-error',
  template: `
    @if (message()) {
      <p
        class="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        role="alert"
      >
        {{ message() }}
      </p>
    }
  `,
  host: { class: 'block', '[class.hidden]': '!message()' },
})
export class FormError {
  readonly message = input.required<string | null>();
}
