import { adminData, jsonBody } from "@/services/api/admin-fetch";
import type { DoctorAccountDetail } from "@/types/admin/doctor-account";

export function fetchDoctorSelfProfile() {
  return adminData<DoctorAccountDetail>("/api/doctor/profile");
}

export function updateDoctorSelfProfile(body: Record<string, unknown>) {
  return adminData<DoctorAccountDetail>("/api/doctor/profile", jsonBody("PATCH", body));
}

export function sendDoctorSelfEmailVerification(email: string) {
  return adminData<{ cooldownSeconds: number }>(
    "/api/doctor/profile/verify-email/send",
    jsonBody("POST", { email }),
  );
}

export function confirmDoctorSelfEmailVerification(email: string, otp: string) {
  return adminData<{ verificationToken: string }>(
    "/api/doctor/profile/verify-email/confirm",
    jsonBody("POST", { email, otp }),
  );
}
