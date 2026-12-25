import { Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { TaskService } from '../../services/task.service';
import { EmptyState } from '../../shared/components/empty-state';
import { ErrorState } from '../../shared/components/error-state';
import { LoadingState } from '../../shared/components/loading-state';
import { PageHeader } from '../../shared/components/page-header';
import { Pager } from '../../shared/components/pager';
import { PAGE_SIZE } from '../../shared/utils/paging';
import { TaskTable } from './task-table';

@Component({
  selector: 'app-task-list-page',
  imports: [PageHeader, LoadingState, ErrorState, EmptyState, Pager, TaskTable],
  templateUrl: './task-list-page.html',
})
export class TaskListPage {
  private readonly taskService = inject(TaskService);

  protected readonly pageSize = PAGE_SIZE;
  protected readonly page = signal(1);

  protected readonly tasks = rxResource({
    params: () => ({ page: this.page() }),
    stream: ({ params }) => this.taskService.getPage(params.page, PAGE_SIZE),
  });
}
