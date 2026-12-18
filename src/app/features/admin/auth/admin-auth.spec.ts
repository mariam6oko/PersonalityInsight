import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { SupabaseClientProvider } from '../../../core/supabase/supabase-client';
import { fakeSupabase } from '../admin.testing';
import { AdminAuth } from './admin-auth';
import { adminGuard } from './admin.guard';

describe('AdminAuth and adminGuard', () => {
  function setup(isAdmin: boolean) {
    const supabase = fakeSupabase({ isAdmin });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: SupabaseClientProvider, useValue: supabase.provider },
      ],
    });
    return TestBed.inject(AdminAuth);
  }

  const runGuard = () =>
    TestBed.runInInjectionContext(() => adminGuard({} as never, {} as never)) as Promise<unknown>;

  it('should send visitors without a session to the sign-in page', async () => {
    setup(true);

    const result = await runGuard();

    expect(TestBed.inject(Router).serializeUrl(result as never)).toBe('/admin/login');
  });

  it('should let an administrator in after signing in', async () => {
    const auth = setup(true);

    const error = await auth.signIn('editor@example.com', 'secret');

    expect(error).toBeNull();
    expect(auth.email()).toBe('editor@example.com');
    expect(await runGuard()).toBe(true);
  });

  it('should refuse an account that is not an administrator', async () => {
    const auth = setup(false);

    const error = await auth.signIn('reader@example.com', 'secret');

    expect(error).toBe('This account is not an administrator.');
    expect(auth.isAdmin()).toBe(false);
  });
});
