import { Component, input, output } from '@angular/core';
import { AiError } from '../../core/errors/ai-error';

/** The error of a failed AI request, with "Try again" when that can help (502, 503). */
@Component({
  selector: 'app-ai-error-box',
  template: `
    @if (error(); as error) {
      <div
        class="flex flex-wrap items-center justify-between gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        role="alert"
      >
        <span>{{ error.message }}</span>
        @if (error.canRetry) {
          <button type="button" class="btn btn-secondary" (click)="retry.emit()">Try again</button>
        }
      </div>
    }
  `,
  host: { class: 'block', '[class.hidden]': '!error()' },
})
export class AiErrorBox {
  readonly error = input.required<AiError | null>();
  readonly retry = output();
}
