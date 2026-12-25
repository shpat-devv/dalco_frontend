import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LoginPage } from './login-page';

const FORBIDDEN = { status: 403, statusText: 'Forbidden' };
const NOT_VERIFIED =
  'Email address is not verified. Open the link we emailed you, or request a new one.';

describe('LoginPage', () => {
  let page: HTMLElement;
  let backend: HttpTestingController;
  let render: () => Promise<void>;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(LoginPage);
    page = fixture.nativeElement as HTMLElement;
    backend = TestBed.inject(HttpTestingController);
    render = () => fixture.whenStable();
    await render();
  });

  afterEach(() => backend.verify());

  const type = (id: string, value: string) => {
    const input = page.querySelector<HTMLInputElement>(`#${id}`)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };

  const logIn = async (
    usernameOrEmail: string,
    [body, status]: [string, { status: number; statusText: string }],
  ) => {
    type('usernameOrEmail', usernameOrEmail);
    type('password', 'secret-password');
    page.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    backend.expectOne('/api/user/login').flush(body, status);
    await render();
  };

  const resendButton = () =>
    [...page.querySelectorAll('button')].find((b) => b.textContent?.includes('Send a new link'));

  it('offers a new verification link when login answers 403, with the email filled in', async () => {
    await logIn('ann@example.test', [NOT_VERIFIED, FORBIDDEN]);

    expect(page.textContent).toContain(NOT_VERIFIED);
    expect(page.querySelector<HTMLInputElement>('#resendEmail')!.value).toBe('ann@example.test');

    resendButton()!.click();
    const request = backend.expectOne('/api/user/resend-verification');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ email: 'ann@example.test' });
    request.flush(null, { status: 202, statusText: 'Accepted' });
    await render();

    expect(page.textContent).toContain('we have sent a new link');
    expect(resendButton()).toBeUndefined();
  });

  it('asks for the email when the user logged in with their username', async () => {
    await logIn('ann', [NOT_VERIFIED, FORBIDDEN]);
    expect(page.querySelector<HTMLInputElement>('#resendEmail')!.value).toBe('');

    resendButton()!.click(); // the empty field is not sent
    await render();
    expect(page.textContent).toContain('Email');

    type('resendEmail', 'ann@example.test');
    resendButton()!.click();
    backend
      .expectOne('/api/user/resend-verification')
      .flush(null, { status: 202, statusText: 'Accepted' });
  });

  it('shows the error when sending the link fails, and lets the user try again', async () => {
    await logIn('ann@example.test', [NOT_VERIFIED, FORBIDDEN]);

    resendButton()!.click();
    backend
      .expectOne('/api/user/resend-verification')
      .flush(null, { status: 429, statusText: 'Too Many Requests' });
    await render();

    expect(page.textContent).toContain('Too many attempts');
    expect(resendButton()?.disabled).toBe(false);
  });

  it('does not offer a new link for a wrong password', async () => {
    await logIn('ann@example.test', [
      'Invalid credentials.',
      { status: 401, statusText: 'Unauthorized' },
    ]);

    expect(page.textContent).toContain('Invalid credentials.');
    expect(page.querySelector('#resendEmail')).toBeNull();
  });
});
