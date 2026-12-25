import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/*
 * Our own validation rules, next to the ones Angular has in `Validators`.
 *
 * A validator returns null when the value is fine, or an object that names the problem. Add the text
 * for a new problem in validation-message.ts.
 */

/** Text that is required and not only spaces. The backend refuses text with only spaces. */
export const requiredText: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const text = String(control.value ?? '').trim();
  return text === '' ? { required: true } : null;
};

/** A whole number. Empty fields are allowed, combine it with Validators.required. */
export const wholeNumber: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const isEmpty = control.value === null || control.value === '';
  return isEmpty || Number.isInteger(Number(control.value)) ? null : { wholeNumber: true };
};

/** The largest number that fits in an `int` of the backend. */
export const MAX_ID = 2_147_483_647;

/** The backend allows at most this many workers for a task. */
const MAX_WORKERS = 100;

/** Turns "3, 5, 8" into [3, 5, 8]. Parts that are not a number become NaN. */
export function parseUserIds(text: string): number[] {
  return text
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part !== '')
    .map((part) => (/^\d+$/.test(part) ? Number(part) : NaN));
}

/** User ids separated by commas: 1 to 100 of them, each one only once. */
export const userIdList: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const ids = parseUserIds(String(control.value ?? ''));

  if (ids.length === 0) {
    return { required: true };
  }
  // A comparison with NaN is always false, so this also finds the parts that are not a number.
  if (!ids.every((id) => id >= 1 && id <= MAX_ID)) {
    return { userIdFormat: true };
  }
  if (new Set(ids).size !== ids.length) {
    return { userIdDuplicate: true };
  }
  if (ids.length > MAX_WORKERS) {
    return { userIdCount: { max: MAX_WORKERS } };
  }
  return null;
};

/** The backend allows at most this many required skills for a task. */
export const MAX_SKILLS = 10;

/** Turns "Angular, Testing" into ["Angular", "Testing"]. Empty parts and repeats are left out. */
export function parseSkills(text: string): string[] {
  const skills = text
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part !== '');
  return [...new Set(skills)];
}

/** Skills separated by commas: none to MAX_SKILLS of them. */
export const skillList: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const count = parseSkills(String(control.value ?? '')).length;
  return count > MAX_SKILLS ? { skillCount: { max: MAX_SKILLS } } : null;
};
