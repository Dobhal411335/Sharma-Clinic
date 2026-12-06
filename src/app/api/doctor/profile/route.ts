import { ZodError, z } from "zod";
import { NextResponse } from "next/server";

import { auth } from "@/auth";
import {
  getDoctorAccount,
  updateDoctorAccount,
} from "@/features/doctors/doctor-accounts.service";
import { resolveDoctorIdForUser } from "@/features/doctors/doctor-availability.service";
import { jsonData, jsonMessage, readJson, zodMessage } from "@/features/cms/http";
import { isDoctor } from "@/lib/auth/permissions";

const qualificationCardSchema = z.object({
  id: z.string().trim().min(1).max(80),
  heading: z.string().trim().max(200).default(""),
  descriptions: z.array(z.string().max(50_000)).max(20).default([]),
});

const profileSchema = z.object({
  prefix: z.string().trim().max(40).optional(),
  name: z.string().trim().min(1).max(200),
  specializations: z.array(z.string().trim().min(1).max(120)).min(1).max(20),
  about: z.string().trim().min(1).max(100_000),
  experienceYears: z.coerce.number().int().min(0).max(80),
  state: z.string().trim().max(120).default(""),
  city: z.string().trim().max(120).default(""),
  phone: z.string().trim().max(30).default(""),
  phones: z.array(z.string().trim().max(30)).max(10).optional(),
  email: z.string().trim().max(320).default(""),
  location: z.string().trim().max(500).default(""),
  qualificationTitle: z.string().trim().max(200).default("Qualification"),
  qualificationCards: z.array(qualificationCardSchema).max(30).default([]),
  photoUrl: z.string().trim().min(1).max(2000),
  photoPublicId: z.string().trim().max(500).default(""),
  active: z.boolean(),
  order: z.coerce.number().int().min(0).max(10_000).optional(),
});

const updateSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  email: z.string().trim().email("Enter a valid email address.").optional(),
  emailVerificationToken: z.string().trim().optional(),
  phone: z.string().trim().max(30).optional(),
  phones: z.array(z.string().trim().max(30)).max(10).optional(),
  profile: profileSchema.optional(),
});

async function requireDoctorUser(): Promise<
  | { ok: true; userId: string }
  | { ok: false; response: NextResponse }
> {
  const session = await auth();
  if (!session?.user?.id || !isDoctor(session.user)) {
    return {
      ok: false,
      response: jsonMessage(401, "Doctor authentication required."),
    };
  }
  const doctorId =
    session.user.doctorId ?? (await resolveDoctorIdForUser(session.user.id));
  if (!doctorId) {
    return {
      ok: false,
      response: jsonMessage(404, "Doctor profile is not linked to this account."),
    };
  }
  return { ok: true, userId: session.user.id };
}

export async function GET() {
  const authResult = await requireDoctorUser();
  if (!authResult.ok) return authResult.response;

  try {
    const data = await getDoctorAccount(authResult.userId);
    return jsonData(
      {
        ...data,
        passwordPrefill: null,
        canShowPendingPassword: false,
        pendingPassword: null,
      },
      "Doctor profile",
    );
  } catch (error) {
    return jsonMessage(
      404,
      error instanceof Error ? error.message : "Doctor profile not found.",
    );
  }
}

export async function PATCH(request: Request) {
  const authResult = await requireDoctorUser();
  if (!authResult.ok) return authResult.response;

  const payload = await readJson(request);
  if (!payload.ok) return payload.response;

  try {
    const body = updateSchema.parse(payload.body);
    // Doctors cannot change their own consultation fee (field omitted from schema).
    const data = await updateDoctorAccount(authResult.userId, {
      name: body.name,
      email: body.email,
      emailVerificationToken: body.emailVerificationToken,
      phone: body.phone,
      phones: body.phones,
      profile: body.profile,
    });
    return jsonData(
      {
        ...data,
        passwordPrefill: null,
        canShowPendingPassword: false,
        pendingPassword: null,
      },
      "Doctor profile updated.",
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return jsonMessage(400, zodMessage(error));
    }
    return jsonMessage(
      400,
      error instanceof Error ? error.message : "Could not update profile.",
    );
  }
}
