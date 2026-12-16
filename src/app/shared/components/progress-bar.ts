import { Component, input } from '@angular/core';

/** A bar that is filled from 0 to 100 percent. */
@Component({
  selector: 'app-progress-bar',
  template: `
    <div class="flex items-center gap-3">
      <div
        class="h-2 min-w-16 flex-1 overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        [attr.aria-valuenow]="value()"
        [attr.aria-label]="label()"
      >
        <div class="h-full rounded-full bg-brand-600" [style.width.%]="value()"></div>
      </div>
      <span class="w-10 text-right text-sm text-slate-600 tabular-nums">{{ value() }}%</span>
    </div>
  `,
})
export class ProgressBar {
  readonly value = input.required<number>();
  /** What the progress is about. Read aloud by screen readers. */
  readonly label = input('Progress');
}
