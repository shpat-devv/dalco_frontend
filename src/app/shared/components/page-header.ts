import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * The title at the top of a page. Put buttons between the tags:
 *
 *   <app-page-header title="Projects">
 *     <a class="btn btn-primary" routerLink="/projects/new">New project</a>
 *   </app-page-header>
 */
@Component({
  selector: 'app-page-header',
  imports: [RouterLink],
  template: `
    @if (backLink(); as link) {
      <a class="link mb-2 inline-block text-sm" [routerLink]="link">← {{ backLabel() }}</a>
    }
    <div class="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0">
        <h1 class="text-2xl font-semibold tracking-tight wrap-anywhere">{{ title() }}</h1>
        @if (description()) {
          <p class="mt-1 text-sm text-slate-600">{{ description() }}</p>
        }
      </div>
      <!-- ng-content is the place where the content between the tags appears. -->
      <div class="flex flex-wrap gap-2"><ng-content /></div>
    </div>
  `,
})
export class PageHeader {
  readonly title = input.required<string>();
  readonly description = input<string>();
  /** Address of the "back" link, for example ['/projects', 3]. No link when left out. */
  readonly backLink = input<string | (string | number)[]>();
  readonly backLabel = input('Back');
}
