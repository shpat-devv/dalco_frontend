import { Component, input } from '@angular/core';

/** Shown when a list has no items. A button can be put between the tags. */
@Component({
  selector: 'app-empty-state',
  template: `
    <div class="flex flex-col items-center gap-3 px-4 py-10 text-center">
      <p class="font-medium">{{ title() }}</p>
      @if (description()) {
        <p class="max-w-md text-sm text-slate-600">{{ description() }}</p>
      }
      <ng-content />
    </div>
  `,
})
export class EmptyState {
  readonly title = input.required<string>();
  readonly description = input<string>();
}
