import { Component, ElementRef, afterRenderEffect, inject, viewChild } from '@angular/core';
import { ConfirmDialogService } from './confirm-dialog.service';

/**
 * Draws the question of ConfirmDialogService. Pages do not use this component directly.
 *
 * It uses the <dialog> element of the browser, which keeps the keyboard focus inside the dialog and
 * closes with Escape.
 */
@Component({
  selector: 'app-confirm-dialog',
  template: `
    <dialog
      #dialog
      class="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg p-6 shadow-xl backdrop:bg-slate-900/50"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-message"
      (cancel)="$event.preventDefault(); confirmDialog.answer(false)"
    >
      @if (confirmDialog.question(); as question) {
        <h2 id="confirm-title" class="text-lg font-semibold wrap-anywhere">{{ question.title }}</h2>
        <p id="confirm-message" class="mt-2 text-sm wrap-anywhere text-slate-600">
          {{ question.message }}
        </p>
        <div class="mt-6 flex flex-wrap justify-end gap-2">
          <button type="button" class="btn btn-secondary" (click)="confirmDialog.answer(false)">
            Cancel
          </button>
          <button type="button" class="btn btn-danger" (click)="confirmDialog.answer(true)">
            {{ question.confirmLabel }}
          </button>
        </div>
      }
    </dialog>
  `,
})
export class ConfirmDialog {
  protected readonly confirmDialog = inject(ConfirmDialogService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    // An effect runs again whenever a signal that it reads changes. Here: open or close the dialog.
    // This kind waits until the buttons are drawn, so that the browser can put the focus on Cancel.
    afterRenderEffect(() => {
      const dialogElement = this.dialog().nativeElement;
      if (this.confirmDialog.question() !== null) {
        dialogElement.showModal();
      } else if (dialogElement.open) {
        dialogElement.close();
      }
    });
  }
}
