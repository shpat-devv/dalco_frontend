import { Component, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { getErrorMessage } from '../../core/errors/error-message';
import { FormError } from '../../shared/components/form-error';
import { AccessibleField } from '../../shared/forms/accessible-field';
import { FormField } from '../../shared/forms/form-field';
import { requiredText } from '../../shared/forms/validators';

/** /login: POST /api/user/login */
@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, RouterLink, FormField, AccessibleField, FormError],
  templateUrl: './login-page.html',
})
export class LoginPage {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  /** The page the user wanted to open, from ?returnUrl=… in the address. Set by the authGuard. */
  readonly returnUrl = input<string>();

  protected readonly isSubmitting = signal(false);
  protected readonly serverError = signal<string | null>(null);

  protected readonly form = new FormGroup({
    usernameOrEmail: new FormControl('', {
      nonNullable: true,
      validators: [requiredText, Validators.maxLength(50)],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [requiredText, Validators.maxLength(128)],
    }),
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched(); // makes all error messages visible
      return;
    }

    this.isSubmitting.set(true);
    this.serverError.set(null);

    this.authService.login(this.form.getRawValue()).subscribe({
      next: () => void this.router.navigateByUrl(this.returnUrl() ?? '/projects'),
      error: (error: unknown) => {
        this.serverError.set(getErrorMessage(error));
        this.isSubmitting.set(false);
      },
    });
  }
}
