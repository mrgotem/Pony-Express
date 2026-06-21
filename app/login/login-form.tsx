"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { browserClient } from "@/lib/db/browser";

function normalizePhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  if (input.startsWith("+")) return input;
  return `+${digits}`;
}

export function LoginForm({ redirectTo }: { redirectTo: string }) {
  const router = useRouter();
  const supabase = browserClient();
  const [mode, setMode] = useState<"phone" | "email">("phone");
  const [step, setStep] = useState<"input" | "verify">("input");
  const [contact, setContact] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === "phone") {
        const phone = normalizePhone(contact);
        const { error } = await supabase.auth.signInWithOtp({ phone });
        if (error) throw error;
        setStep("verify");
      } else {
        const { error } = await supabase.auth.signInWithOtp({
          email: contact,
          options: { emailRedirectTo: `${window.location.origin}${redirectTo}` },
        });
        if (error) throw error;
        setStep("verify");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send code");
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === "phone") {
        const phone = normalizePhone(contact);
        const { error } = await supabase.auth.verifyOtp({
          phone,
          token: code,
          type: "sms",
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.verifyOtp({
          email: contact,
          token: code,
          type: "email",
        });
        if (error) throw error;
      }
      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Code didn't work");
    } finally {
      setBusy(false);
    }
  }

  if (step === "verify") {
    return (
      <form onSubmit={verifyCode} className="mt-8 space-y-4">
        <p className="text-sm text-muted-foreground">
          {mode === "phone"
            ? `Code sent to ${contact}. Check your texts.`
            : `Magic code sent to ${contact}. Check your email.`}
        </p>
        <div className="space-y-2">
          <Label htmlFor="code">6-digit code</Label>
          <Input
            id="code"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            placeholder="123456"
            className="text-lg tracking-widest"
            required
          />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div className="flex gap-2">
          <Button type="submit" disabled={busy || code.length < 6} size="lg">
            {busy ? "Verifying…" : "Sign in"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setStep("input");
              setCode("");
            }}
          >
            Use a different {mode === "phone" ? "number" : "email"}
          </Button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={sendCode} className="mt-8 space-y-4">
      <div className="flex gap-2 text-sm">
        <button
          type="button"
          onClick={() => setMode("phone")}
          className={`px-3 py-1 rounded-full border ${
            mode === "phone" ? "bg-primary text-primary-foreground" : ""
          }`}
        >
          Phone
        </button>
        <button
          type="button"
          onClick={() => setMode("email")}
          className={`px-3 py-1 rounded-full border ${
            mode === "email" ? "bg-primary text-primary-foreground" : ""
          }`}
        >
          Email
        </button>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact">
          {mode === "phone" ? "Mobile number" : "Email"}
        </Label>
        <Input
          id="contact"
          type={mode === "phone" ? "tel" : "email"}
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder={mode === "phone" ? "(940) 555-0123" : "you@ranch.com"}
          required
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" size="lg" disabled={busy} className="w-full">
        {busy ? "Sending…" : "Send code"}
      </Button>
    </form>
  );
}
