import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router';
import { useState, useEffect } from 'react';
import { z } from 'zod';
import { toast } from 'sonner';
import axios from 'axios';
import { Sparkles, ArrowRight, Loader2, Mail, Lock } from 'lucide-react';

import { useAuthStore } from '@/lib/auth-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email').max(255),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
});

export const Route = createFileRoute('/auth')({
  beforeLoad: () => {
    if (typeof window === 'undefined') return;

    const data = localStorage.getItem('au-admin-session');
    if (data) {
      try {
        const session = JSON.parse(data);
        if (session && session.user) {
          throw redirect({ to: '/dashboard' });
        }
      } catch {
        // invalid JSON
      }
    }
  },
  component: AuthPage,
});

const MODES = {
  LOGIN: 'login',
  FORGOT_PASSWORD: 'forgot',
};

// eslint-disable-next-line react-refresh/only-export-components
function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState(MODES.LOGIN);
  const [loading, setLoading] = useState(false);
  const setUser = useAuthStore((state) => state.setUser);

  useEffect(() => {
    document.title = 'Sign in — Algo Union Admin';
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Decorative background elements with heavy blur filters */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-secondary/20 blur-[100px]" />
      </div>

      <div className="flex min-h-screen items-center justify-center px-4 py-12">
        <div className="w-full max-w-md animate-in fade-in zoom-in-95 duration-500">
          <div className="mb-8 flex flex-col items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl gradient-primary shadow-glow">
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="text-center">
              <h1 className="font-display text-2xl font-bold tracking-tight">Algo Union Admin</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {mode === MODES.LOGIN ? 'Sign in to your admin account' : 'Reset your password'}
              </p>
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-8">
            {mode === MODES.LOGIN ? (
              <form
                method="POST"
                onSubmit={async (e: React.FormEvent<HTMLFormElement>) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  const email = formData.get('email') as string;
                  const password = formData.get('password') as string;

                  const parsed = loginSchema.safeParse({ email, password });
                  if (!parsed.success) {
                    toast.error(parsed.error.issues[0].message);
                    return;
                  }

                  setLoading(true);
                  try {
                    const response = await axios.post('/admin/api/login', {
                      email: parsed.data.email,
                      password: parsed.data.password,
                    });

                    const { session, user } = response.data;
                    const mappedUser = {
                      ...user,
                      role: 'authenticated',
                      aud: 'authenticated',
                      user_metadata: { full_name: user.name },
                      app_metadata: { role: user.role },
                    };

                    const mappedSession = { ...session, user: mappedUser };
                    localStorage.setItem('au-admin-session', JSON.stringify(mappedSession));

                    setUser(mappedUser);
                    toast.success('Welcome back');
                    navigate({ to: '/dashboard' });
                  } catch (error: any) {
                    const msg =
                      error.response?.data?.message || error.message || 'Failed to sign in';
                    toast.error(
                      msg === 'Invalid login credentials' ? 'Invalid email or password' : msg
                    );
                  } finally {
                    setLoading(false);
                  }
                }}
                className="space-y-5"
              >
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      defaultValue=""
                      className="pl-10 h-11 rounded-xl bg-background/50 backdrop-blur-sm transition-colors focus:bg-background"
                      placeholder="you@algounion.com"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <button
                      type="button"
                      onClick={() => {
                        setLoading(false);
                        setMode(MODES.FORGOT_PASSWORD);
                      }}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      required
                      autoComplete="current-password"
                      defaultValue=""
                      className="pl-10 h-11 rounded-xl bg-background/50 backdrop-blur-sm transition-colors focus:bg-background"
                      placeholder="••••••••"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                  <Checkbox name="remember" defaultChecked={true} />
                  Remember me on this device
                </label>
                <Button
                  type="submit"
                  disabled={loading}
                  className="h-11 w-full rounded-xl gradient-primary text-primary-foreground shadow-glow hover:opacity-95 border-0"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      Sign in <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  Admin accounts are provisioned by the Super Admin from inside the dashboard.
                </p>
              </form>
            ) : (
              <form
                method="POST"
                onSubmit={async (e: React.FormEvent<HTMLFormElement>) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  const email = formData.get('email') as string;

                  const parsed = z.string().email().safeParse(email);
                  if (!parsed.success) {
                    toast.error('Enter a valid email');
                    return;
                  }
                  setLoading(true);

                  // Mock forgot password for now, or update it later if backend has it.
                  setTimeout(() => {
                    setLoading(false);
                    toast.success('Password reset link sent — check your email');
                    setMode(MODES.LOGIN);
                  }, 1000);
                }}
                className="space-y-5"
              >
                <div className="space-y-2">
                  <Label htmlFor="fmail">Email</Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="fmail"
                      name="email"
                      type="email"
                      required
                      defaultValue=""
                      className="pl-10 h-11 rounded-xl bg-background/50 backdrop-blur-sm transition-colors focus:bg-background"
                      placeholder="you@algounion.com"
                    />
                  </div>
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="h-11 w-full rounded-xl gradient-primary text-primary-foreground shadow-glow hover:opacity-95 border-0"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send reset link'}
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    setLoading(false);
                    setMode(MODES.LOGIN);
                  }}
                  className="block w-full cursor-pointer text-center text-sm text-muted-foreground hover:text-foreground"
                >
                  ← Back to sign in
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
