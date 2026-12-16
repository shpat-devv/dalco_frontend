import { Component, inject, input, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { getErrorMessage } from '../../core/errors/error-message';
import { NotificationService } from '../../core/notifications/notification.service';
import { ReportService } from '../../services/report.service';
import { FormError } from '../../shared/components/form-error';
import { AccessibleField } from '../../shared/forms/accessible-field';
import { FormField } from '../../shared/forms/form-field';
import { requiredText } from '../../shared/forms/validators';

/** The form for a new report on the task page: POST /api/report */
@Component({
  selector: 'app-report-form',
  imports: [ReactiveFormsModule, FormField, AccessibleField, FormError],
  templateUrl: './report-form.html',
})
export class ReportForm {
  private readonly reportService = inject(ReportService);
  private readonly notifications = inject(NotificationService);

  readonly taskId = input.required<number>();
  /** Tells the list that there is a new report. */
  readonly created = output();

  protected readonly isSaving = signal(false);
  protected readonly serverError = signal<string | null>(null);

  /** The backend requires both fields (ReportDto). */
  protected readonly form = new FormGroup({
    message: new FormControl('', {
      nonNullable: true,
      validators: [requiredText, Validators.maxLength(300)],
    }),
    difficulties: new FormControl('', {
      nonNullable: true,
      validators: [requiredText, Validators.maxLength(300)],
    }),
  });

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.serverError.set(null);

    const request = { ...this.form.getRawValue(), taskId: this.taskId() };
    this.reportService.create(request).subscribe({
      next: () => {
        this.notifications.success('Report added.');
        this.isSaving.set(false);
        this.form.reset(); // empties the fields, ready for the next report
        this.created.emit();
      },
      error: (error: unknown) => {
        this.serverError.set(getErrorMessage(error));
        this.isSaving.set(false);
      },
    });
  }
}
