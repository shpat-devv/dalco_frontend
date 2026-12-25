import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { getErrorMessage } from '../../core/errors/error-message';
import { UserService } from '../../services/user.service';
import { FormError } from '../../shared/components/form-error';
import { AccessibleField } from '../../shared/forms/accessible-field';
import { FormField } from '../../shared/forms/form-field';
import { requiredText } from '../../shared/forms/validators';

/**
 * /login: POST /api/user/login
 *
 * When the backend requires a verified email address, login answers 403 until the user has opened the
 * link in the email. The page then offers to send a new link (POST /api/user/resend-verification).
 */
@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, RouterLink, FormField, AccessibleField, FormError],
  templateUrl: './login-page.html',
})
export class LoginPage {
  private readonly authService = inject(AuthService);
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);

  /** The page the user wanted to open, from ?returnUrl=… in the address. Set by the authGuard. */
  readonly returnUrl = input<string>();

  protected readonly isSubmitting = signal(false);
  protected readonly serverError = signal<string | null>(null);

  /** True after login answered 403: the password is right, but the email is not verified yet. */
  protected readonly needsVerification = signal(false);
  protected readonly resendState = signal<'idle' | 'sending' | 'sent'>('idle');
  protected readonly resendError = signal<string | null>(null);

  /** The email is filled in from the login form when the user logged in with their address. */
  protected readonly resendForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email, Validators.maxLength(50)],
    }),
  });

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
    this.needsVerification.set(false);

    this.authService.login(this.form.getRawValue()).subscribe({
      next: () => void this.router.navigateByUrl(this.returnUrl() ?? '/projects'),
      error: (error: unknown) => {
        this.serverError.set(getErrorMessage(error));
        this.isSubmitting.set(false);
        if (error instanceof HttpErrorResponse && error.status === 403) {
          this.showResendForm();
        }
      },
    });
  }

  protected resendVerification(): void {
    if (this.resendForm.invalid) {
      this.resendForm.markAllAsTouched();
      return;
    }

    this.resendState.set('sending');
    this.resendError.set(null);

    this.userService.resendVerification(this.resendForm.getRawValue().email.trim()).subscribe({
      next: () => this.resendState.set('sent'),
      error: (error: unknown) => {
        this.resendError.set(getErrorMessage(error));
        this.resendState.set('idle');
      },
    });
  }

  private showResendForm(): void {
    const typed = this.form.controls.usernameOrEmail.value.trim();
    this.resendForm.reset({ email: typed.includes('@') ? typed : '' });
    this.resendState.set('idle');
    this.resendError.set(null);
    this.needsVerification.set(true);
  }
}
