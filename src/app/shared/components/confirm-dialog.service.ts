import { Service, signal } from '@angular/core';

export interface ConfirmQuestion {
  title: string;
  message: string;
  /** Text of the button that says yes, for example "Delete project". */
  confirmLabel: string;
}

/**
 * Asks the user to confirm something:
 *
 *   const confirmed = await this.confirmDialog.ask({ title: '…', message: '…', confirmLabel: '…' });
 *   if (!confirmed) return;
 *
 * The dialog itself is drawn by confirm-dialog.ts, which is placed once in app.html.
 */
@Service()
export class ConfirmDialogService {
  private readonly questionSignal = signal<ConfirmQuestion | null>(null);
  private resolveAnswer: ((confirmed: boolean) => void) | null = null;

  /** The question on the screen, or null when the dialog is closed. */
  readonly question = this.questionSignal.asReadonly();

  ask(question: ConfirmQuestion): Promise<boolean> {
    // If another question is still open, count it as "no".
    this.answer(false);

    this.questionSignal.set(question);
    return new Promise((resolve) => {
      this.resolveAnswer = resolve;
    });
  }

  /** Called by the dialog when the user has chosen. */
  answer(confirmed: boolean): void {
    this.questionSignal.set(null);
    this.resolveAnswer?.(confirmed);
    this.resolveAnswer = null;
  }
}
