import { Component, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/auth/auth.service';

/** The bar at the top: app name, link to the account page and the logout button. */
@Component({
  selector: 'app-navbar',
  imports: [RouterLink],
  templateUrl: './navbar.html',
})
export class Navbar {
  protected readonly authService = inject(AuthService);

  readonly isMenuOpen = input.required<boolean>();
  readonly menuToggle = output();
}
