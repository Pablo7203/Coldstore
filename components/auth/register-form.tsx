"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { ActionSubmitButton } from "@/components/ui/action-submit-button";
import { signUpCustomer } from "@/app/(auth)/actions";
import {
  AuthMessage,
  fieldClassName,
  submitClassName,
} from "@/components/auth/auth-shell";

export function RegisterForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState(signUpCustomer, {});
  const [values, setValues] = useState({
    fullName: "",
    phone: "",
    email: "",
  });
  const [editedFields, setEditedFields] = useState({
    fullName: false,
    phone: false,
    email: false,
    password: false,
  });

  const fieldErrors = {
    fullName: editedFields.fullName ? undefined : state.fieldErrors?.fullName,
    phone: editedFields.phone ? undefined : state.fieldErrors?.phone,
    email: editedFields.email ? undefined : state.fieldErrors?.email,
    password: editedFields.password ? undefined : state.fieldErrors?.password,
  };
  const hasVisibleFieldErrors = Object.values(fieldErrors).some(Boolean);

  function updateField(field: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setEditedFields((current) => ({ ...current, [field]: true }));
  }

  return (
    <div>
      <div className="mb-7">
        <h2 className="text-2xl font-semibold tracking-tight">
          Create a customer account
        </h2>
        <p className="mt-2 text-sm leading-6 text-[#5e6b64]">
          Use your details to place and follow orders with Grand Pa’s.
        </p>
      </div>
      <form
        action={formAction}
        className="space-y-4"
        onSubmit={() =>
          setEditedFields({
            fullName: false,
            phone: false,
            email: false,
            password: false,
          })
        }
      >
        {next ? <input type="hidden" name="next" value={next} /> : null}
        <AuthMessage
          message={
            state.fieldErrors && !hasVisibleFieldErrors ? undefined : state.message
          }
          success={state.success}
        />
        <div>
          <label htmlFor="fullName" className="text-sm font-medium">
            Full name
          </label>
          <input
            id="fullName"
            name="fullName"
            autoComplete="name"
            minLength={2}
            maxLength={120}
            required
            value={values.fullName}
            onChange={(event) => updateField("fullName", event.target.value)}
            aria-invalid={Boolean(fieldErrors.fullName)}
            aria-describedby={fieldErrors.fullName ? "fullName-error" : undefined}
            className={`${fieldClassName} aria-invalid:border-[#b7472a]`}
          />
          {fieldErrors.fullName ? (
            <FieldError id="fullName-error" message={fieldErrors.fullName} />
          ) : null}
        </div>
        <div>
          <label htmlFor="phone" className="text-sm font-medium">
            Phone number
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            minLength={7}
            maxLength={32}
            required
            value={values.phone}
            onChange={(event) => updateField("phone", event.target.value)}
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={fieldErrors.phone ? "phone-error" : "phone-hint"}
            className={`${fieldClassName} aria-invalid:border-[#b7472a]`}
          />
          <p id="phone-hint" className="mt-1.5 text-xs text-[#5e6b64]">
            Flexible formats accepted: 024 123 4567, 24 123 4567, or +233 24 123 4567.
          </p>
          {fieldErrors.phone ? (
            <FieldError id="phone-error" message={fieldErrors.phone} />
          ) : null}
        </div>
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
            value={values.email}
            onChange={(event) => updateField("email", event.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "email-error" : undefined}
            className={`${fieldClassName} aria-invalid:border-[#b7472a]`}
          />
          {fieldErrors.email ? (
            <FieldError id="email-error" message={fieldErrors.email} />
          ) : null}
        </div>
        <div>
          <label htmlFor="password" className="text-sm font-medium">
            Password
          </label>
          <input
            key={state.success ? "signup-success" : "signup-form"}
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            onChange={() =>
              setEditedFields((current) => ({ ...current, password: true }))
            }
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={fieldErrors.password ? "password-error" : "password-hint"}
            className={`${fieldClassName} aria-invalid:border-[#b7472a]`}
          />
          {fieldErrors.password ? (
            <FieldError id="password-error" message={fieldErrors.password} />
          ) : (
            <p id="password-hint" className="mt-1.5 text-xs text-[#5e6b64]">
              Use at least 8 characters.
            </p>
          )}
        </div>
        <ActionSubmitButton
          disabled={pending}
          pendingLabel="Creating account…"
          className={submitClassName}
        >
          Create account
        </ActionSubmitButton>
      </form>
      <p className="mt-6 text-sm text-[#5e6b64]">
        Already registered?{" "}
        <Link
          href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
          className="font-semibold text-[#2f654f] underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

function FieldError({ id, message }: { id: string; message: string }) {
  return (
    <p id={id} className="mt-1.5 text-xs leading-5 text-[#87351f]">
      {message}
    </p>
  );
}
