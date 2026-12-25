import { Component, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface MenuItem {
  label: string;
  path: string;
}

/** The main menu. */
@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav
      class="border-b border-slate-200 bg-white p-4 lg:border-0 lg:bg-transparent lg:py-6"
      aria-label="Main"
    >
      <ul class="space-y-1">
        @for (item of menuItems; track item.path) {
          <li>
            <a
              class="block rounded-md px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              [routerLink]="item.path"
              routerLinkActive="bg-brand-50 text-brand-800"
              ariaCurrentWhenActive="page"
              (click)="navigate.emit()"
            >
              {{ item.label }}
            </a>
          </li>
        }
      </ul>
    </nav>
  `,
})
export class Sidebar {
  /** Tells the shell to close the menu on small screens. */
  readonly navigate = output();

  /** ADD NEW PAGES HERE to show them in the menu. The path must exist in app.routes.ts. */
  protected readonly menuItems: MenuItem[] = [
    { label: 'Projects', path: '/projects' },
    { label: 'My tasks', path: '/tasks' },
    { label: 'Notifications', path: '/notifications' },
    { label: 'Account', path: '/account' },
  ];
}
