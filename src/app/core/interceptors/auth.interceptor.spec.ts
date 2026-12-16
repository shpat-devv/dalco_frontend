import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthTokens } from '../../models/auth.model';
import { TokenStorageService } from '../auth/token-storage.service';
import { authInterceptor } from './auth.interceptor';

function createTokens(name: string): AuthTokens {
  return {
    accessToken: `access-${name}`,
    accessTokenExpiresAt: '2030-01-01T00:00:00Z',
    refreshToken: `refresh-${name}`,
    refreshTokenExpiresAt: '2030-01-08T00:00:00Z',
  };
}

const UNAUTHORIZED = { status: 401, statusText: 'Unauthorized' };

describe('authInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let tokenStorage: TokenStorageService;
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    tokenStorage = TestBed.inject(TokenStorageService);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    tokenStorage.save(createTokens('old'));
  });

  afterEach(() => backend.verify());

  /** The refresh starts a moment after the 401, so wait until the request is there. */
  const waitForRefreshRequest = () => vi.waitFor(() => backend.expectOne('/api/user/refresh'));
  const getToken = (request: { request: { headers: { get(name: string): string | null } } }) =>
    request.request.headers.get('Authorization');

  it('adds the access token to backend requests', () => {
    http.get('/api/project').subscribe();
    expect(getToken(backend.expectOne('/api/project'))).toBe('Bearer access-old');
  });

  it('does not send the token to other websites or to the login endpoint', () => {
    http.get('https://example.com/api/project').subscribe();
    http.post('/api/user/login', {}).subscribe();
    expect(getToken(backend.expectOne('https://example.com/api/project'))).toBeNull();
    expect(getToken(backend.expectOne('/api/user/login'))).toBeNull();
  });

  it('refreshes once when several requests get a 401, and repeats them all', async () => {
    const first = firstValueFrom(http.get('/api/project'));
    const second = firstValueFrom(http.get('/api/task'));
    backend.expectOne('/api/project').flush(null, UNAUTHORIZED);
    backend.expectOne('/api/task').flush(null, UNAUTHORIZED);

    // expectOne fails when there is more than one refresh request.
    const refresh = await waitForRefreshRequest();
    expect(refresh.request.body).toEqual({ refreshToken: 'refresh-old' });
    refresh.flush(createTokens('new'));

    const repeated = await vi.waitFor(() => backend.expectOne('/api/project'));
    expect(getToken(repeated)).toBe('Bearer access-new');
    repeated.flush(['project']);
    (await vi.waitFor(() => backend.expectOne('/api/task'))).flush(['task']);

    expect(await first).toEqual(['project']);
    expect(await second).toEqual(['task']);
    expect(tokenStorage.read()?.refreshToken).toBe('refresh-new');
  });

  it('uses the tokens of another tab instead of refreshing again', async () => {
    const result = firstValueFrom(http.get('/api/project'));
    const request = backend.expectOne('/api/project');
    tokenStorage.save(createTokens('other-tab'));
    request.flush(null, UNAUTHORIZED);

    const repeated = await vi.waitFor(() => backend.expectOne('/api/project'));
    expect(getToken(repeated)).toBe('Bearer access-other-tab');
    repeated.flush([]);
    await result;
  });

  it('logs out when the refresh token is rejected', async () => {
    const result = firstValueFrom(http.get('/api/project'));
    backend.expectOne('/api/project').flush(null, UNAUTHORIZED);
    (await waitForRefreshRequest()).flush('Invalid or expired refresh token.', UNAUTHORIZED);

    await expect(result).rejects.toMatchObject({ status: 401 });
    expect(tokenStorage.read()).toBeNull();
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });

  it('keeps the user logged in when the refresh fails for another reason', async () => {
    const result = firstValueFrom(http.get('/api/project'));
    backend.expectOne('/api/project').flush(null, UNAUTHORIZED);
    (await waitForRefreshRequest()).flush(null, { status: 429, statusText: 'Too Many Requests' });

    await expect(result).rejects.toMatchObject({ status: 429 });
    expect(tokenStorage.read()?.refreshToken).toBe('refresh-old');
    expect(navigate).not.toHaveBeenCalled();
  });
});
