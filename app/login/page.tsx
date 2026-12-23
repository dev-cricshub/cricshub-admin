"use client";

import { Loader2, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { sendOtp, verifyOtp } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (step === "phone") {
        if (!/^\d{10}$/.test(phone)) throw new Error("Enter your 10-digit phone number.");
        await sendOtp(phone);
        setStep("otp");
      } else {
        await verifyOtp(phone, otp);
        router.replace("/");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-slate-900 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <Image src="/logo.png" alt="CricsHub" width={56} height={56} priority />
          <h1 className="mt-4 text-xl font-semibold text-white">CricsHub Admin</h1>
          <p className="mt-1 text-sm text-slate-400">Only admin accounts can sign in.</p>
        </div>
        <form onSubmit={submit} className="space-y-4 rounded-2xl bg-white p-6 shadow-xl">
          {step === "phone" ? (
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Phone number</span>
              <div className="mt-1.5 flex rounded-lg border border-slate-200 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-100">
                <span className="flex items-center border-r border-slate-200 px-3 text-sm text-slate-500">+91</span>
                <input autoFocus inputMode="numeric" maxLength={10} value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  className="w-full rounded-r-lg px-3 py-2.5 text-sm outline-none" placeholder="10-digit number" />
              </div>
            </label>
          ) : (
            <label className="block">
              <span className="text-sm font-medium text-slate-700">OTP sent to +91 {phone}</span>
              <input autoFocus inputMode="numeric" maxLength={6} value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-center text-lg tracking-[0.5em] outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100" placeholder="······" />
              <button type="button" onClick={() => { setStep("phone"); setOtp(""); }} className="mt-2 text-xs font-medium text-brand-600 hover:underline">
                Change number
              </button>
            </label>
          )}
          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
          <button type="submit" disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-500 py-2.5 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-60">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
            {step === "phone" ? "Send OTP" : "Sign in"}
          </button>
        </form>
        <p className="mt-6 text-center text-xs text-slate-500">You are signed out when you close the browser.</p>
      </div>
    </div>
  );
}
