import { Component, computed, input, model } from '@angular/core';

/**
 * "Previous" and "Next" buttons below a list. Hidden when everything fits on one page.
 *
 *   <app-pager [(page)]="page" [pageSize]="pageSize" [itemCount]="projects.value().length" />
 *
 * The backend does not say how many items exist in total. So when a page is completely full, we assume
 * that there may be another one.
 */
@Component({
  selector: 'app-pager',
  template: `
    @if (page() > 1 || mayHaveNextPage()) {
      <nav class="mt-4 flex items-center justify-between gap-4" aria-label="Pages">
        <button
          type="button"
          class="btn btn-secondary"
          [disabled]="page() === 1"
          (click)="page.set(page() - 1)"
        >
          Previous
        </button>
        <span class="text-sm text-slate-600">Page {{ page() }}</span>
        <button
          type="button"
          class="btn btn-secondary"
          [disabled]="!mayHaveNextPage()"
          (click)="page.set(page() + 1)"
        >
          Next
        </button>
      </nav>
    }
  `,
})
export class Pager {
  /** `model` is an input that this component can also change. Use it with [(page)]. */
  readonly page = model.required<number>();
  readonly pageSize = input.required<number>();
  /** Number of items on the current page. */
  readonly itemCount = input.required<number>();

  protected readonly mayHaveNextPage = computed(() => this.itemCount() >= this.pageSize());
}
