import { Component, computed, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl } from '@angular/forms';
import { switchMap } from 'rxjs';
import { getValidationMessage } from './validation-message';

/**
 * A label, an optional hint and the validation error around one form field:
 *
 *   <app-form-field label="Name" fieldId="name" [control]="form.controls.name">
 *     <input class="input" id="name" formControlName="name" />
 *   </app-form-field>
 *
 * `fieldId` must be the same as the `id` of the input, so that the label belongs to the input.
 */
@Component({
  selector: 'app-form-field',
  template: `
    <label class="mb-1.5 block text-sm font-medium" [for]="fieldId()">{{ label() }}</label>
    <ng-content />
    @if (hint()) {
      <p class="mt-1.5 text-sm text-slate-600" [id]="fieldId() + '-hint'">{{ hint() }}</p>
    }
    @if (errorMessage()) {
      <p class="mt-1.5 text-sm text-red-700" [id]="fieldId() + '-error'">{{ errorMessage() }}</p>
    }
  `,
  host: { class: 'block' },
})
export class FormField {
  readonly label = input.required<string>();
  readonly fieldId = input.required<string>();
  readonly control = input.required<AbstractControl>();
  readonly hint = input<string>();

  /**
   * Reactive Forms do not use signals. This turns everything that happens to the form field (typing,
   * leaving the field, submitting) into a signal, so that the error message below is updated.
   */
  private readonly lastControlEvent = toSignal(
    toObservable(this.control).pipe(switchMap((control) => control.events)),
  );

  /** Only shown after the user has left the field or has tried to submit the form. */
  protected readonly errorMessage = computed(() => {
    this.lastControlEvent();
    const { touched, errors } = this.control();
    return touched && errors !== null ? getValidationMessage(errors) : null;
  });
}
