'use client';

import { useState, type FormEvent } from 'react';
import { CircleAlert } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GENERIC_ERROR_MESSAGE } from '@/lib/errors';
import { SIGN_IN_SERVER_ERROR } from '../constants/sign-in-errors';
import { getSafeCallbackUrl } from '../utils/safe-callback-url';

export function SignInForm({ callbackUrl }: { callbackUrl?: string | null }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    setMessage(null);
    try {
      const result = await signIn('credentials', {
        email: String(data.get('email') ?? ''),
        password: String(data.get('password') ?? ''),
        redirect: false,
      });
      if (!result || !result.ok || result.error) {
        setMessage(
          result?.error === SIGN_IN_SERVER_ERROR
            ? GENERIC_ERROR_MESSAGE
            : 'Email or password is incorrect.',
        );
        setPending(false);
        return;
      }
      router.replace(getSafeCallbackUrl(callbackUrl, window.location.origin));
      router.refresh();
    } catch {
      setMessage(GENERIC_ERROR_MESSAGE);
      setPending(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={onSubmit} noValidate>
      {message ? (
        <Alert variant="destructive" className="flex items-start gap-2">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{message}</span>
        </Alert>
      ) : null}
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>
      <Button type="submit" className="w-full" loading={pending}>
        {pending ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  );
}
