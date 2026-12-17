"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CloseIcon, UserIcon } from "@/components/icons";
import { useCart } from "@/components/cart-provider";
import { useWishlist } from "@/components/wishlist-provider";

type Account = { name: string; email: string; password: string };
type Session = { name: string; email: string };

const USERS_KEY = "funiro-demo-users";
const SESSION_KEY = "funiro-demo-session";

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "F";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function loadUsers(): Account[] {
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((u) => u && typeof u.email === "string" && typeof u.password === "string" && typeof u.name === "string") : [];
  } catch { return []; }
}
function saveUsers(users: Account[]) { window.localStorage.setItem(USERS_KEY, JSON.stringify(users)); }
function loadSession(): Session | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    if (p && typeof p.email === "string" && typeof p.name === "string") return { name: p.name, email: p.email };
  } catch {}
  return null;
}
function saveSession(s: Session | null) {
  if (s) window.localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  else window.localStorage.removeItem(SESSION_KEY);
}

export function AccountMenu() {
  const pathname = usePathname();
  const { count: cartCount } = useCart();
  const { count: wishlistCount } = useWishlist();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [position, setPosition] = useState({ top: 76, left: 16, right: 16, width: undefined as number | undefined });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    // migrate old demo account if present
    try {
      const legacy = window.localStorage.getItem("funiro-account");
      if (legacy && !window.localStorage.getItem(SESSION_KEY)) {
        const p = JSON.parse(legacy);
        if (p?.name && p?.email) {
          const users = loadUsers();
          const emailLower = String(p.email).toLowerCase();
          if (!users.find((u) => u.email.toLowerCase() === emailLower)) {
            users.push({ name: String(p.name), email: String(p.email), password: "demo1234" });
            saveUsers(users);
          }
          saveSession({ name: String(p.name), email: String(p.email) });
        }
      }
    } catch {}
    setSession(loadSession());
    setHydrated(true);
  }, []);

  useEffect(() => { setOpen(false); setError(null); }, [pathname]);

  const updatePosition = useCallback(() => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    if (window.innerWidth < 640) {
      setPosition({ top: Math.max(rect.bottom + 8, 80), left: 16, right: 16, width: undefined });
    } else {
      setPosition({ top: rect.bottom + 14, left: 0, right: Math.max(16, window.innerWidth - rect.right), width: 320 });
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    updatePosition();
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!panelRef.current?.contains(target) && !buttonRef.current?.contains(target)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, updatePosition]);

  const handleSignUp = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const safeName = name.trim();
    const safeEmail = email.trim().toLowerCase();
    const safePass = password;
    if (!safeName || !safeEmail || !safePass) return setError("Please fill in all fields.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(safeEmail)) return setError("Enter a valid email address.");
    if (safePass.length < 8) return setError("Password must be at least 8 characters.");
    const users = loadUsers();
    if (users.find((u) => u.email.toLowerCase() === safeEmail)) return setError("An account with this email already exists. Please sign in.");
    const user = { name: safeName, email: safeEmail, password: safePass };
    users.push(user); saveUsers(users);
    const s = { name: user.name, email: user.email }; saveSession(s); setSession(s);
    setName(""); setEmail(""); setPassword("");
  };

  const handleSignIn = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const safeEmail = email.trim().toLowerCase();
    const safePass = password;
    if (!safeEmail || !safePass) return setError("Please enter your email and password.");
    const users = loadUsers();
    const user = users.find((u) => u.email.toLowerCase() === safeEmail);
    if (!user || user.password !== safePass) return setError("Invalid email or password.");
    const s = { name: user.name, email: user.email }; saveSession(s); setSession(s);
    setName(""); setEmail(""); setPassword("");
  };

  const signOut = () => { saveSession(null); setSession(null); setMode("signin"); setError(null); };

  const panel = open ? (
    <>
      <div className="fixed inset-0 z-[64] bg-black/20 backdrop-blur-[1px] sm:hidden" onClick={() => setOpen(false)} aria-hidden="true" />
      <div ref={panelRef} id="account-panel" role="dialog" aria-modal="false" aria-label="Account menu"
        style={{ top: position.top, left: position.width ? undefined : position.left, right: position.right, width: position.width }}
        className="fixed z-[65] max-h-[calc(100vh-96px)] overflow-y-auto rounded-[10px] border border-black/10 bg-white p-5 shadow-2xl">
        {session ? (
          <>
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gold text-base font-semibold text-white">{initials(session.name)}</span>
              <div className="min-w-0">
                <p className="truncate text-base font-medium text-black">{session.name}</p>
                <p className="truncate text-sm text-muted-light">{session.email}</p>
              </div>
            </div>
            <dl className="mt-5 space-y-3 border-y border-black/10 py-4 text-sm">
              <div className="flex items-center justify-between gap-4"><dt className="text-muted-light">Account status</dt><dd className="font-medium text-new">Signed in</dd></div>
              <div className="flex items-center justify-between gap-4"><dt className="text-muted-light">Saved items</dt><dd className="font-medium text-black">{wishlistCount}</dd></div>
              <div className="flex items-center justify-between gap-4"><dt className="text-muted-light">Cart items</dt><dd className="font-medium text-black">{cartCount}</dd></div>
            </dl>
            <div className="mt-4 space-y-1">
              <Link href="/wishlist" onClick={() => setOpen(false)} className="flex items-center justify-between rounded-[6px] px-3 py-2.5 text-sm font-medium text-black transition-colors hover:bg-[#F9F1E7] hover:text-gold">My wishlist <span className="text-muted-light">{wishlistCount}</span></Link>
              <Link href="/cart" onClick={() => setOpen(false)} className="flex items-center justify-between rounded-[6px] px-3 py-2.5 text-sm font-medium text-black transition-colors hover:bg-[#F9F1E7] hover:text-gold">My cart <span className="text-muted-light">{cartCount}</span></Link>
            </div>
            <button type="button" onClick={signOut} className="mt-4 w-full rounded-[6px] border border-black px-4 py-2.5 text-sm font-medium text-black transition-colors hover:border-gold hover:bg-gold hover:text-white">Sign out</button>
            <p className="mt-3 text-center text-[11px] leading-4 text-muted-light">Demo auth: local device session only.</p>
          </>
        ) : (
          <>
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F9F1E7] text-gold"><UserIcon className="h-6 w-6" /></span>
              <div>
                <p className="text-base font-medium text-black">{mode === "signup" ? "Create your account" : "Welcome to Furniro"}</p>
                <p className="text-sm text-muted-light">{mode === "signup" ? "Sign up for a local demo account." : "Sign in to view your account details."}</p>
              </div>
            </div>
            <div className="mt-4 flex gap-2 text-sm">
              <button type="button" onClick={() => { setMode("signin"); setError(null); }} className={`flex-1 rounded-[6px] px-3 py-2 font-medium ${mode==="signin" ? "bg-[#F9F1E7] text-gold" : "text-muted-light hover:text-black"}`}>Sign in</button>
              <button type="button" onClick={() => { setMode("signup"); setError(null); }} className={`flex-1 rounded-[6px] px-3 py-2 font-medium ${mode==="signup" ? "bg-[#F9F1E7] text-gold" : "text-muted-light hover:text-black"}`}>Sign up</button>
            </div>
            <form onSubmit={mode === "signup" ? handleSignUp : handleSignIn} className="mt-4 space-y-3">
              {mode === "signup" && (
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted-light">Full name</span>
                  <input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" className="field rounded-[6px] py-2.5 text-sm" />
                </label>
              )}
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted-light">Email address</span>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" className="field rounded-[6px] py-2.5 text-sm" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-muted-light">Password</span>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete={mode==="signup" ? "new-password" : "current-password"} className="field rounded-[6px] py-2.5 text-sm" />
              </label>
              {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
              <button type="submit" className="w-full rounded-[6px] bg-gold px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#a17a26]">{mode === "signup" ? "Create account" : "Sign in"}</button>
            </form>
            <p className="mt-3 text-center text-[11px] leading-4 text-muted-light">Demo auth: stored on this device only. No real backend.</p>
          </>
        )}
        <button type="button" onClick={() => setOpen(false)} aria-label="Close account menu" className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-muted-light transition-colors hover:bg-[#F9F1E7] hover:text-black sm:hidden"><CloseIcon className="h-4 w-4" /></button>
      </div>
    </>
  ) : null;

  return (
    <>
      <button ref={buttonRef} type="button" aria-label={session ? `Account menu for ${session.name}` : "Account menu"} aria-haspopup="dialog" aria-expanded={open} aria-controls="account-panel"
        onClick={() => setOpen((v) => !v)} className="relative flex h-6 w-6 items-center justify-center rounded-full text-black transition-colors hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 sm:h-7 sm:w-7">
        <UserIcon className="h-6 w-6 sm:h-7 sm:w-7" />
        {session ? <span className="absolute right-0 top-0 h-2 w-2 rounded-full bg-new ring-2 ring-white" /> : null}
      </button>
      {mounted && panel ? createPortal(panel, document.body) : null}
    </>
  );
}
