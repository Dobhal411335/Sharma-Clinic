"use client";

import { useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type DoctorEmailOtpFieldProps = {
  id?: string;
  label?: string;
  email: string;
  savedEmail: string;
  verificationToken: string | null;
  verifiedEmail: string | null;
  otpSectionVisible: boolean;
  sendingOtp: boolean;
  confirmingOtp: boolean;
  error?: string;
  onEmailChange: (nextEmail: string) => void;
  onSendOtp: () => void;
  onConfirmOtp: (otp: string) => void;
};

export function DoctorEmailOtpField({
  id = "doctor-email-otp-input",
  label = "Email",
  email,
  savedEmail,
  verificationToken,
  verifiedEmail,
  otpSectionVisible,
  sendingOtp,
  confirmingOtp,
  error,
  onEmailChange,
  onSendOtp,
  onConfirmOtp,
}: DoctorEmailOtpFieldProps) {
  const [otp, setOtp] = useState("");
  const normalized = email.trim().toLowerCase();
  const savedNormalized = savedEmail.trim().toLowerCase();
  const emailChanged = normalized !== savedNormalized;
  const emailVerified =
    !emailChanged || (Boolean(verificationToken) && verifiedEmail === normalized);

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id={id}
          type="email"
          value={email}
          onChange={(event) => {
            setOtp("");
            onEmailChange(event.target.value);
          }}
          placeholder="doctor@example.com"
          className="flex-1"
        />
        {emailChanged ? (
          <Button
            type="button"
            variant="outline"
            disabled={sendingOtp || !normalized.includes("@") || emailVerified}
            onClick={onSendOtp}
          >
            {sendingOtp ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              "Verify email"
            )}
          </Button>
        ) : null}
      </div>

      {emailChanged && emailVerified ? (
        <p className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
          <ShieldCheck className="size-4" aria-hidden />
          New email verified
        </p>
      ) : null}

      {emailChanged && !emailVerified ? (
        <p className="text-xs text-amber-700">
          Email changed. Verify the new email with OTP before saving.
        </p>
      ) : null}

      {emailChanged && otpSectionVisible && !emailVerified ? (
        <div className="space-y-2 rounded-xl border border-dashed border-border bg-muted/20 p-4">
          <Label htmlFor={`${id}-code`}>Verification code</Label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              id={`${id}-code`}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otp}
              onChange={(event) =>
                setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="6-digit code"
              className="flex-1"
            />
            <Button
              type="button"
              disabled={confirmingOtp || otp.length !== 6}
              onClick={() => onConfirmOtp(otp)}
            >
              {confirmingOtp ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                "Confirm code"
              )}
            </Button>
          </div>
        </div>
      ) : null}

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
