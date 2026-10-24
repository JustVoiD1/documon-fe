import Link from 'next/link';
import { signout } from './auth/sign-out/actions';
import { Button } from '@/components/ui/button';
import { getUser } from './auth/user/actions';

import { redirect } from 'next/navigation';
import LogoAnimated from '@/components/logo-animated';
import {
  IconArrowRight,
  IconMessageCircle,
  IconSparkles,
} from '@tabler/icons-react';
import TextType from '@/components/TextType';


// Server components using auth methods must be rendered dynamically

export const dynamic = 'force-dynamic';

export default async function Home() {
  const user = await getUser();

  if (user) {
    redirect('/chat');
  }

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-background text-foreground">
      {/* Background decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute left-1/2 top-[-180px] h-[360px] w-[360px] -translate-x-1/2 rounded-full bg-primary/10 blur-[100px]" />
        <div className="absolute bottom-[-200px] right-[-100px] h-[350px] w-[350px] rounded-full bg-primary/5 blur-[100px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 flex h-20 items-center justify-between px-6 sm:px-10">
        <Link
          href="/"
          aria-label="Home"
          className="flex items-center gap-3"
        >
          <span className="text-lg font-semibold tracking-tight">
            Smriti
          </span>
        </Link>

      </header>

      {/* Hero */}
      <section className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-24 pt-12 text-center">
        <LogoAnimated width={200} height={200} className='scale-200' />

        <h1 className="max-w-4xl text-4xl font-semibold tracking-tighter sm:text-6xl sm:leading-[1.1]">
          Talk with&nbsp;
          <TextType text={['notes.', 'ideas.', 'memories.']}
            cursorStyle="underscore"
            deleteMode={'backspace'}
            typeEffect={'none'}
            cursorGlide
            showCursor
            className="text-primary" />
        </h1>

        <p className="mt-6 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg">
          A place to ask questions, turn curiosity into
          something meaningful.
        </p>

        <div className="mt-9 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <Button size="lg" className="h-12 px-7 text-base">
            <Link href="/auth/sign-up">
              <span>Sign up</span>
            </Link>
          </Button>

          <Button
            size="lg"
            variant="outline"
            className="h-12 px-7 text-base"
          >
            <Link href="/auth/sign-in">
              <span>Sign in</span>
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 flex flex-col items-center justify-between gap-2 border-t border-border/50 px-6 py-5 text-xs text-muted-foreground sm:flex-row sm:px-10">
        <span>Made for curious minds.</span>
        <span>Simple conversations. Endless possibilities.</span>
      </footer>
    </main>
  );
}