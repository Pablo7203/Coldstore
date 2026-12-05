"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ActionSubmitButton } from "@/components/ui/action-submit-button";
import { signIn } from "@/app/(auth)/actions";
import {
  AuthMessage,
  fieldClassName,
  submitClassName,
} from "@/components/auth/auth-shell";

export function LoginForm({ notice, next }: { notice?: string; next?: string }) {
  const [state, formAction, pending] = useActionState(signIn, {});
  const noticeMessage =
    notice === "inactive"
      ? "This staff account is inactive. Contact the administrator."
      : notice === "link"
        ? "That sign-in link is invalid or has expired. Request a new one."
        : undefined;

  return (
    <div>
      <div className="mb-7">
        <h2 className="text-2xl font-semibold tracking-tight">Sign in</h2>
        <p className="mt-2 text-sm leading-6 text-[#5e6b64]">
          Staff and customers can use their email and password.
        </p>
      </div>
      <form action={formAction} className="space-y-5">
        {next ? <input type="hidden" name="next" value={next} /> : null}
        <AuthMessage message={state.message ?? noticeMessage} success={state.success} />
        <div>
          <label htmlFor="email" className="text-sm font-medium">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className={fieldClassName}
          />
        </div>
        <div>
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="password" className="text-sm font-medium">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-[#2f654f] underline-offset-4 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            minLength={8}
            required
            className={fieldClassName}
          />
        </div>
        <ActionSubmitButton
          disabled={pending}
          pendingLabel="Signing in…"
          className={submitClassName}
        >
          Sign in
        </ActionSubmitButton>
      </form>
      <p className="mt-6 text-sm text-[#5e6b64]">
        Shopping with us online?{" "}
        <Link
          href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"}
          className="font-semibold text-[#2f654f] underline-offset-4 hover:underline"
        >
          Create a customer account
        </Link>
      </p>
    </div>
  );
}
