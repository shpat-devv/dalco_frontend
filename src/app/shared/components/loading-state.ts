import { Component, input } from '@angular/core';

/** Shown while data is being loaded. */
@Component({
  selector: 'app-loading-state',
  template: `
    <div class="flex items-center justify-center gap-3 py-12 text-sm text-slate-600" role="status">
      <span
        class="size-5 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600"
        aria-hidden="true"
      ></span>
      {{ message() }}
    </div>
  `,
})
export class LoadingState {
  readonly message = input('Loading…');
}
