"use client";

import { authClient } from "@/lib/auth-client";
import { useState } from "react";
import { ROUTES } from "@/constants/routes";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

export default function SignInPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { data, error } = await authClient.signIn.email(
        {
          email,
          password,
          callbackURL: ROUTES.home,
        },
        {
          onRequest: (ctx) => {
            //show loading
          },
          onSuccess: (ctx) => {
            router.push(ROUTES.home);
          },
          onError: (ctx) => {
            // display the error message
            alert(ctx.error.message);
          },
        },
      );

      if (error) {
        setError(error.message || "Sign in failed");
      }
    } catch {
      setError("An unexpected error occured");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 md:p-8">
      <FieldGroup>
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Sign in to your account to continue.
          </p>
        </div>
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            placeholder="m@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input
            id="password"
            type="password"
            autoComplete="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Field>
        <Field>
          <Button type="submit" disabled={loading}>
            Sign in
            {loading && <Spinner data-icon="inline-start" />}
          </Button>
        </Field>
        <FieldDescription className="text-center">
          Don't have an account? <Link href={ROUTES.auth.signUp}>Sign up</Link>
        </FieldDescription>
      </FieldGroup>

      {error && <div className="text-red-500 text-sm text-center">{error}</div>}
    </form>
  );
}
