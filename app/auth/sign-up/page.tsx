'use client';

import { useActionState, useState } from 'react';
import { signUpWithEmail } from './actions';
import Link from 'next/link';
import { IconEye, IconEyeOff } from '@tabler/icons-react';
export default function SignUpForm() {
    const [state, formAction, isPending] = useActionState(signUpWithEmail, null);
    const [visible, isVisible] = useState(false)

    return (
        <form action={formAction}
            className="flex flex-col gap-5 min-h-screen items-center justify-center bg-background">

            <div className="w-sm">
                <h1 className="mt-10 text-center text-2xl/9 font-bold text-foreground">Create new account</h1>
            </div>

            <div className='flex flex-col gap-1.5 w-sm'>
                <label htmlFor="name" className="block text-sm font-medium text-neutral-100">Name</label>
                <input id="name" name="name" type="text" required placeholder="Full name"
                    className="block rounded-md w-full bg-white/5 px-2 py-1.5 placeholder:text-gray-500 text-foreground outline-1 outline-white/10 focus:outline-primary"
                />
            </div>

            <div className='flex flex-col gap-1.5 w-sm'>
                <label htmlFor="email" className="block text-sm font-medium text-neutral-100">Email address</label>
                <input id="email" name="email" type="email" required placeholder="your@email.com" autoComplete='email'
                    className="block rounded-md w-full bg-white/5 px-2 py-1.5 placeholder:text-neutral-500 text-foreground outline-1 outline-white/10  focus:outline-primary" />
            </div>

            <div className='flex flex-col gap-1.5 w-sm relative'>
                <label htmlFor="password" className="block text-sm font-medium text-neutral-100">Password</label>
                <input id="password" name="password" type={visible ? "text" : "password"} required placeholder="*****" autoComplete='new-password'
                    className="block rounded-md w-full bg-white/5 px-2 py-1.5 placeholder:text-neutral-500 text-foreground outline-1 outline-white/10  focus:outline-primary" />
                <button type="button" onClick={() => isVisible(!visible)} className="absolute right-2 top-8">
                    {visible ? <IconEyeOff className='text-foreground' /> : <IconEye className='text-foreground' />}
                </button>
            </div>

            {state?.error && (
                <div className="rounded-md px-3 py-2 text-sm text-red-500">
                    {state.error}
                </div>
            )}

            <button type="submit" disabled={isPending}
                className="flex w-sm justify-center rounded-md bg-primary px-3 py-1.5 text-sm/6 font-semibold text-foreground hover:bg-primary/80">
                {isPending ? 'Creating account...' : 'Create Account'}
            </button>

            <p className='text-sm'>Already have an account? <Link href="/auth/sign-in" className="text-primary hover:underline">Sign in</Link></p>
        </form>
    );
}