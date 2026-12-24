"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PageBanner } from "@/components/page-banner";
import { Features } from "@/components/features";
import { useAuth } from "@/components/auth-provider";
import { ApiError } from "@/lib/api";

const bannerImage = "/images/banner-clean.jpg";

export default function SignUpPage() {
  const router = useRouter();
  const { user, hydrated, signUp } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (hydrated && user) {
      router.replace("/");
    }
  }, [hydrated, user, router]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const safeName = fullName.trim();
    const safeEmail = email.trim().toLowerCase();

    if (!safeName || !safeEmail || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }
    if (safeName.length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(safeEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await signUp(safeName, safeEmail, password);
      router.push("/");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.detail);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageBanner
        title="Sign Up"
        crumbs={[{ label: "Home", href: "/" }, { label: "Sign Up" }]}
        image={bannerImage}
      />

      <section className="py-12 lg:py-[80px]">
        <div className="container-page">
          <div className="mx-auto max-w-[560px] rounded-[10px] border border-line bg-white p-6 shadow-sm sm:p-10">
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-gold">Join Furniro</p>
            <h1 className="mt-3 text-[28px] font-semibold leading-tight text-black sm:text-[36px]">
              Create your account
            </h1>
            <p className="mt-3 text-base leading-7 text-muted">
              Create an account to enjoy a personalized Furniro shopping experience.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
              <label className="block">
                <span className="mb-2 block text-base font-medium text-black">Full name</span>
                <input
                  type="text"
                  name="fullName"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="field rounded-[10px]"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-base font-medium text-black">Email address</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="field rounded-[10px]"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-base font-medium text-black">Password</span>
                <input
                  type="password"
                  name="password"
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="field rounded-[10px]"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-base font-medium text-black">Confirm password</span>
                <input
                  type="password"
                  name="confirmPassword"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="field rounded-[10px]"
                />
              </label>

              {error ? (
                <div role="alert" className="rounded-[8px] border border-sale/20 bg-sale/5 px-4 py-3 text-sm text-sale">
                  {error}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-[5px] bg-gold py-4 text-base font-medium text-white transition-colors hover:bg-[#a17a26] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting ? "Creating account..." : "Create account"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-muted">
              Already have an account?{" "}
              <Link href="/signin" className="font-medium text-gold underline-offset-2 hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </section>

      <Features />
    </>
  );
}
