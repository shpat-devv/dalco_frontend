import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';

/**
 * The backend only accepts a completed task with progress 100. This keeps the two form fields in step:
 * - ticking "Completed" sets the progress to 100
 * - lowering the progress removes the tick
 *
 * Call it in the constructor of a component: takeUntilDestroyed stops it when the component is removed.
 */
export function syncProgressWithCompleted(
  progress: FormControl<number | null> | FormControl<number>,
  completed: FormControl<boolean>,
): void {
  completed.valueChanges.pipe(takeUntilDestroyed()).subscribe((isCompleted) => {
    if (isCompleted && progress.value !== 100) {
      progress.setValue(100);
    }
  });

  (progress as FormControl<number | null>).valueChanges
    .pipe(takeUntilDestroyed())
    .subscribe((newProgress) => {
      if (newProgress !== 100 && completed.value) {
        completed.setValue(false);
      }
    });
}
