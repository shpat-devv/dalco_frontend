import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ConfirmDialog } from './shared/components/confirm-dialog';
import { NotificationList } from './shared/components/notification-list';

/** The outermost component. The frame with the menu is in layout/shell.ts. */
@Component({
  imports: [RouterOutlet, ConfirmDialog, NotificationList],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {}
