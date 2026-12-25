import { Component, inject, input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth/auth.service';
import { AccessibleField } from '../../shared/forms/accessible-field';
import { FormField } from '../../shared/forms/form-field';
import { MAX_ID, parseUserIds, userIdList, wholeNumber } from '../../shared/forms/validators';

/*
 * Choosing the supervisor and the workers of a task.
 *
 * The backend can only give user ids: it has no endpoint that finds a user by name or email. So people
 * are entered by id for now. Everything about that is in this file. When a user search exists, replace
 * the template and these three functions; the task form does not need to change.
 */

/** The people fields of the task form. */
export type PeopleControls = FormGroup<{
  supervisorId: FormControl<number | null>;
  workerIds: FormControl<string>;
}>;

/** The chosen people, as the backend wants them. */
export interface ChosenPeople {
  supervisorId: number;
  workerIds: number[];
}

export function createPeopleControls(): PeopleControls {
  return new FormGroup({
    supervisorId: new FormControl<number | null>(null, [
      Validators.required,
      wholeNumber,
      Validators.min(1),
      Validators.max(MAX_ID),
    ]),
    // Text in the form ("3, 5"), a list of numbers in the request ([3, 5]).
    workerIds: new FormControl('', { nonNullable: true, validators: [userIdList] }),
  });
}

/** Shows the people of an existing task. A deleted supervisor (null) leaves the field empty. */
export function setChosenPeople(
  controls: PeopleControls,
  people: { supervisorId: number | null; workerIds: number[] },
): void {
  controls.setValue({ supervisorId: people.supervisorId, workerIds: people.workerIds.join(', ') });
}

/** The chosen people, or null while the fields are not valid. */
export function readChosenPeople(controls: PeopleControls): ChosenPeople | null {
  const { supervisorId, workerIds } = controls.getRawValue();
  if (controls.invalid || supervisorId === null) {
    return null;
  }
  return { supervisorId, workerIds: parseUserIds(workerIds) };
}

/**
 *   <app-people-picker [controls]="form.controls.people" />
 *
 * Must be inside the <form [formGroup]> of the page.
 */
@Component({
  selector: 'app-people-picker',
  imports: [ReactiveFormsModule, FormField, AccessibleField],
  template: `
    <fieldset class="space-y-6" [formGroup]="controls()">
      <legend class="sr-only">People</legend>
      <p class="text-sm text-slate-600">
        People are entered by user id. Everyone can find their id on their Account page.
        @if (currentUser(); as user) {
          Yours is <strong>{{ user.id }}</strong>.
        }
      </p>

      <app-form-field
        label="Supervisor id"
        fieldId="supervisorId"
        hint="Can update the progress, read all reports and use the AI analysis"
        [control]="controls().controls.supervisorId"
      >
        <input
          class="input"
          id="supervisorId"
          type="number"
          min="1"
          formControlName="supervisorId"
        />
      </app-form-field>

      <app-form-field
        label="Worker ids"
        fieldId="workerIds"
        hint="Can submit reports. Separate ids with commas, for example 3, 5, 8"
        [control]="controls().controls.workerIds"
      >
        <input class="input" id="workerIds" type="text" formControlName="workerIds" />
      </app-form-field>
    </fieldset>
  `,
})
export class PeoplePicker {
  protected readonly currentUser = inject(AuthService).currentUser;

  readonly controls = input.required<PeopleControls>();
}
