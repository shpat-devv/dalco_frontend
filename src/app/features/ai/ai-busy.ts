import { Component, input } from '@angular/core';

/**
 * Shown while an AI request runs. These requests usually take 4 to 7 seconds but can take 90, so the
 * user is told that waiting is normal.
 */
@Component({
  selector: 'app-ai-busy',
  template: `
    <div class="flex items-center gap-3 py-4 text-sm text-slate-600" role="status">
      <span
        class="size-5 shrink-0 animate-spin rounded-full border-2 border-slate-300 border-t-violet-600"
        aria-hidden="true"
      ></span>
      <span>
        {{ message() }} This usually takes a few seconds, but can take up to a minute and a half.
      </span>
    </div>
  `,
})
export class AiBusy {
  readonly message = input.required<string>();
}
