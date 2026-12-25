import { ValidationErrors } from '@angular/forms';

/**
 * Turns the errors of a form field into a sentence. All validation texts of the app are here.
 * The names (`required`, `maxlength`, …) are the ones that the validators use.
 */
export function getValidationMessage(errors: ValidationErrors): string {
  if (errors['required']) {
    return 'This field is required.';
  }
  if (errors['minlength']) {
    return `Use at least ${errors['minlength'].requiredLength} characters.`;
  }
  if (errors['maxlength']) {
    const { requiredLength, actualLength } = errors['maxlength'];
    return `Use at most ${requiredLength} characters (now ${actualLength}).`;
  }
  if (errors['min']) {
    return `Enter ${errors['min'].min} or more.`;
  }
  if (errors['max']) {
    return `Enter ${errors['max'].max} or less.`;
  }
  if (errors['wholeNumber']) {
    return 'Enter a whole number.';
  }
  if (errors['email']) {
    return 'Enter a valid email address.';
  }
  if (errors['pattern']) {
    return 'This contains characters that are not allowed.';
  }
  if (errors['userIdFormat']) {
    return 'Enter user ids as numbers separated by commas, for example 3, 5, 8.';
  }
  if (errors['userIdDuplicate']) {
    return 'Enter each user id only once.';
  }
  if (errors['userIdCount']) {
    return `Enter at most ${errors['userIdCount'].max} user ids.`;
  }
  if (errors['skillCount']) {
    return `Enter at most ${errors['skillCount'].max} skills.`;
  }
  return 'This value is not valid.';
}
