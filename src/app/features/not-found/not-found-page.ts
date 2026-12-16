import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Shown for every address that does not exist. */
@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  template: `
    <main class="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 p-4">
      <h1 class="text-2xl font-semibold">Page not found</h1>
      <p class="text-center text-sm text-slate-600">There is no page at this address.</p>
      <a class="btn btn-primary" routerLink="/projects">Go to projects</a>
    </main>
  `,
})
export class NotFoundPage {}
