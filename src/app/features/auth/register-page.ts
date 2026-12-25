import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { getErrorMessage } from '../../core/errors/error-message';
import { NotificationService } from '../../core/notifications/notification.service';
import { UserService } from '../../services/user.service';
import { FormError } from '../../shared/components/form-error';
import { AccessibleField } from '../../shared/forms/accessible-field';
import { FormField } from '../../shared/forms/form-field';
import { requiredText } from '../../shared/forms/validators';

/**
 * /register: POST /api/user/register, then on to the login page. The backend emails a link to confirm
 * the address; depending on its settings, login only works after that.
 */
@Component({
  selector: 'app-register-page',
  imports: [ReactiveFormsModule, RouterLink, FormField, AccessibleField, FormError],
  templateUrl: './register-page.html',
})
export class RegisterPage {
  private readonly userService = inject(UserService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly isSubmitting = signal(false);
  protected readonly serverError = signal<string | null>(null);

  protected readonly form = new FormGroup({
    username: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(20),
        Validators.pattern(/^[A-Za-z0-9_.-]+$/),
      ],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email, Validators.maxLength(50)],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [requiredText, Validators.minLength(8), Validators.maxLength(128)],
    }),
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.serverError.set(null);

    this.userService.register(this.form.getRawValue()).subscribe({
      next: () => {
        this.notifications.success(
          'Account created. We sent you an email with a link to confirm your address.',
        );
        void this.router.navigate(['/login']);
      },
      error: (error: unknown) => {
        this.serverError.set(getErrorMessage(error));
        this.isSubmitting.set(false);
      },
    });
  }
}
