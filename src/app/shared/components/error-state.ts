import { Component, computed, input, output } from '@angular/core';
import { getErrorMessage } from '../../core/errors/error-message';

/** Shown instead of data that could not be loaded, with a button to try again. */
@Component({
  selector: 'app-error-state',
  template: `
    <div class="card flex flex-col items-center gap-4 text-center" role="alert">
      <p class="text-sm text-slate-700">{{ message() }}</p>
      <button type="button" class="btn btn-secondary" (click)="retry.emit()">Try again</button>
    </div>
  `,
})
export class ErrorState {
  /** The error as it was received. This component turns it into a readable message. */
  readonly error = input.required<unknown>();
  readonly retry = output();

  protected readonly message = computed(() => getErrorMessage(this.error()));
}
