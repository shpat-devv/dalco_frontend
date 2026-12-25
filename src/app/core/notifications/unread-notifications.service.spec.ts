import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Navbar } from '../../layout/navbar';
import { AuthService } from '../auth/auth.service';
import { TOKEN_STORAGE_KEY } from '../auth/token-storage.service';
import { UnreadNotificationsService, formatUnreadCount } from './unread-notifications.service';

const UNREAD_URL = '/api/notification?page=1&pageSize=100&unreadOnly=true';

describe('unread notifications', () => {
  let unread: UnreadNotificationsService;
  let backend: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(
      TOKEN_STORAGE_KEY,
      JSON.stringify({ accessToken: 'a', refreshToken: 'r' }),
    );
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    unread = TestBed.inject(UnreadNotificationsService);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backend.verify());

  /** Answers the count request with `count` unread notifications. */
  const answer = (count: number) =>
    backend
      .expectOne((r) => r.urlWithParams === UNREAD_URL)
      .flush(Array.from({ length: count }, (_, id) => ({ id })));

  it('counts the unread notifications', () => {
    expect(unread.count()).toBeNull();
    unread.refresh();
    answer(3);
    expect(unread.count()).toBe(3);
    expect(unread.badgeText()).toBe('3');
  });

  it('shows no badge for 0, and 99+ for a full page', () => {
    expect(formatUnreadCount(null)).toBeNull();
    expect(formatUnreadCount(0)).toBeNull();
    expect(formatUnreadCount(99)).toBe('99');
    expect(formatUnreadCount(100)).toBe('99+');
  });

  it('keeps the last count when a refresh fails', () => {
    unread.refresh();
    answer(2);
    unread.refresh();
    backend
      .expectOne((r) => r.urlWithParams === UNREAD_URL)
      .flush(null, { status: 500, statusText: 'Error' });
    expect(unread.count()).toBe(2);
  });

  it('only uses the newest answer when refreshes overlap', () => {
    unread.refresh();
    unread.refresh();
    const [first, second] = backend.match((r) => r.urlWithParams === UNREAD_URL);
    expect(first.cancelled).toBe(true);
    second.flush([{ id: 1 }]);
    expect(unread.count()).toBe(1);
  });

  it('forgets the count on logout, also when a refresh is still running', () => {
    unread.refresh();
    answer(4);
    unread.refresh();
    const running = backend.expectOne((r) => r.urlWithParams === UNREAD_URL);

    TestBed.inject(AuthService).endSession();

    expect(unread.count()).toBeNull();
    expect(running.cancelled).toBe(true);
  });

  it('shows the count in the navbar badge and removes it on logout', async () => {
    const fixture = TestBed.createComponent(Navbar);
    fixture.componentRef.setInput('isMenuOpen', false);
    await fixture.whenStable();
    const navbar = fixture.nativeElement as HTMLElement;
    const badge = () => navbar.querySelector('[data-testid=unread-badge]');
    const link = () => navbar.querySelector<HTMLAnchorElement>('a[href="/notifications"]')!;

    expect(badge()).toBeNull();
    expect(link().textContent).toContain('Notifications');

    unread.refresh();
    answer(5);
    await fixture.whenStable();
    expect(badge()?.textContent?.trim()).toBe('5');
    expect(link().textContent).toContain('5 unread');

    TestBed.inject(AuthService).endSession();
    await fixture.whenStable();
    expect(badge()).toBeNull();
    expect(link().textContent).not.toContain('unread');
  });
});
