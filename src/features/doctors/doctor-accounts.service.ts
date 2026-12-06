import "server-only";

import { randomInt } from "node:crypto";
import type { StaffApprovalStatus } from "@prisma/client";

import {
  consumeEmailVerifiedToken,
} from "@/features/doctors/doctor-email-verification.service";
import { createItem, listItems, replaceItem, type JsonRecord } from "@/features/cms/store";
import {
  createUnusablePasswordHash,
  hashPassword,
} from "@/lib/auth/password";
import { prisma } from "@/lib/db/prisma";
import { sendDoctorLoginCredentialsEmail } from "@/server/integrations/brevo/send";
import { normalizeDoctorQualification } from "@/schemas/doctor-qualification";
import { doctorProfileSlug, formatDoctorDisplayName } from "@/types/doctors";
import type {
  ApproveDoctorAccountInput,
  CreateDoctorAccountInput,
  DoctorAccountDetail,
  DoctorAccountListItem,
  UpdateDoctorAccountInput,
} from "@/types/admin/doctor-account";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function formatIndianPhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  const ten =
    digits.length > 10 && digits.startsWith("91")
      ? digits.slice(2, 12)
      : digits.slice(0, 10);
  if (ten.length < 8) return ten;
  return `+91${ten}`;
}

function normalizePhoneList(
  phones: string[] | undefined,
  fallbackPhone?: string,
): string[] {
  const rawList = Array.isArray(phones) && phones.length > 0
    ? phones
    : fallbackPhone
      ? [fallbackPhone]
      : [];
  const formatted = rawList
    .map((item) => formatIndianPhone(item))
    .filter(Boolean);
  return Array.from(new Set(formatted));
}

async function uniqueDoctorSlug(baseName: string): Promise<string> {
  const base = doctorProfileSlug(baseName) || "doctor";
  let slug = base;
  let suffix = 2;
  while (await prisma.doctor.findUnique({ where: { slug }, select: { id: true } })) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  return slug;
}

function emptyProfile(name: string, email: string, phone: string, phones: string[] = []) {
  return {
    name: formatDoctorDisplayName(name),
    specializations: ["General"],
    about: "",
    experienceYears: 0,
    state: "",
    city: "",
    phone,
    phones: phones.length > 0 ? phones : phone ? [phone] : [],
    email,
    location: "",
    qualificationTitle: "Qualification",
    qualificationCards: [],
    photoUrl: "",
    photoPublicId: "",
    active: false,
    order: 0,
  };
}

async function findCmsProfileByStaffUserId(staffUserId: string) {
  const items = await listItems("doctor-profile");
  return (
    items.find((item) => String(item.staffUserId ?? "") === staffUserId) ?? null
  );
}

function toListItem(
  user: {
    id: string;
    name: string | null;
    email: string;
    credentialsEmail?: string | null;
    phone: string | null;
    phones?: string[];
    passcode: string | null;
    pendingPassword: string | null;
    approvalStatus: StaffApprovalStatus;
    isActive: boolean;
    credentialsEmailSentAt: Date | null;
    createdAt: Date;
    doctor: { id: string } | null;
  },
  cmsProfileId: string | null,
): DoctorAccountListItem {
  const phones = normalizePhoneList(user.phones, user.phone ?? "");
  return {
    id: user.id,
    doctorId: user.doctor?.id ?? null,
    cmsProfileId,
    name: user.name?.trim() || user.credentialsEmail || user.email,
    email: user.credentialsEmail || user.email,
    phone: phones[0] ?? user.phone ?? "",
    phones,
    passcode: user.passcode ?? "",
    pendingPassword: user.pendingPassword,
    approvalStatus: user.approvalStatus,
    isActive: user.isActive,
    credentialsSent: Boolean(user.credentialsEmailSentAt),
    credentialsEmailSentAt: user.credentialsEmailSentAt?.toISOString() ?? null,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function listDoctorAccounts(filter?: {
  status?: StaffApprovalStatus | "ALL";
}): Promise<DoctorAccountListItem[]> {
  const status = filter?.status && filter.status !== "ALL" ? filter.status : undefined;
  const users = await prisma.user.findMany({
    where: {
      role: "DOCTOR",
      ...(status ? { approvalStatus: status } : {}),
    },
    include: { doctor: { select: { id: true } } },
    orderBy: { createdAt: "desc" },
  });

  const cmsItems = await listItems("doctor-profile");
  const cmsByUser = new Map<string, string>();
  for (const item of cmsItems) {
    const staffUserId = String(item.staffUserId ?? "");
    if (staffUserId) cmsByUser.set(staffUserId, item.id);
  }

  return users.map((user) => toListItem(user, cmsByUser.get(user.id) ?? null));
}

export async function createDoctorAccount(
  input: CreateDoctorAccountInput,
): Promise<DoctorAccountListItem> {
  const email = normalizeEmail(input.email);
  const name = input.name.trim();
  const phones = normalizePhoneList(input.phones, input.phone);
  const phone = phones[0] ?? "";
  const password = input.password;
  const passcode = input.passcode.trim();

  if (!name) throw new Error("Doctor name is required.");
  if (!email.includes("@")) throw new Error("Enter a valid email address.");
  if (!phone || phone.replace(/\D/g, "").length < 10) {
    throw new Error("Enter a valid phone number.");
  }
  if (password.length < 4) throw new Error("Password must be at least 4 characters.");
  if (!passcode || passcode.length < 4) {
    throw new Error("Passcode must be at least 4 characters.");
  }

  await consumeEmailVerifiedToken(email, input.emailVerificationToken);

  const [existingUser, passcodeTaken] = await Promise.all([
    prisma.user.findUnique({ where: { email }, select: { id: true, role: true } }),
    prisma.user.findUnique({ where: { passcode }, select: { id: true } }),
  ]);
  if (existingUser && existingUser.role === "DOCTOR") {
    throw new Error("A doctor account with this email already exists.");
  }
  if (passcodeTaken) throw new Error("This passcode is already in use. Choose another.");

  const passwordHash = await createUnusablePasswordHash();
  const slug = await uniqueDoctorSlug(name);
  const displayName = formatDoctorDisplayName(name);
  const loginEmail = existingUser
    ? `pending-${slug}-${randomInt(1000, 9999)}@doctor.local`
    : email;
  const credentialsEmail = existingUser ? email : null;

  const user = await prisma.$transaction(async (tx) => {
    const createdUser = await tx.user.create({
      data: {
        name: displayName,
        email: loginEmail,
        credentialsEmail,
        phone,
        phones,
        passwordHash,
        role: "DOCTOR",
        isActive: false,
        approvalStatus: "PENDING_APPROVAL",
        pendingPassword: password,
        passcode,
        emailVerifiedAt: new Date(),
      },
    });

    await tx.doctor.create({
      data: {
        userId: createdUser.id,
        slug,
        displayName,
        consultationFeePaise: 0,
        isActive: false,
      },
    });

    return createdUser;
  });

  const doctor = await prisma.doctor.findUniqueOrThrow({
    where: { userId: user.id },
    select: { id: true },
  });

  const profile = emptyProfile(displayName, email, phone, phones);
  const cms = await createItem("doctor-profile", {
    ...profile,
    staffUserId: user.id,
    staffDoctorId: doctor.id,
  } as JsonRecord);

  return toListItem(
    {
      ...user,
      doctor: { id: doctor.id },
    },
    cms.id,
  );
}

export async function getDoctorAccount(userId: string): Promise<DoctorAccountDetail> {
  const user = await prisma.user.findFirst({
    where: { id: userId, role: "DOCTOR" },
    include: {
      doctor: { select: { id: true, consultationFeePaise: true } },
    },
  });
  if (!user) throw new Error("Doctor account not found.");

  const cms = await findCmsProfileByStaffUserId(user.id);
  const list = toListItem(user, cms?.id ?? null);
  const displayEmail = user.credentialsEmail || user.email;
  const userPhones = normalizePhoneList(user.phones, user.phone ?? "");
  const profileSource =
    cms ?? emptyProfile(user.name || displayEmail, displayEmail, userPhones[0] ?? "", userPhones);
  const qualification = normalizeDoctorQualification(
    profileSource as Record<string, unknown>,
  );

  const canShowPendingPassword =
    user.approvalStatus === "PENDING_APPROVAL" || !user.credentialsEmailSentAt;

  const profilePhones = normalizePhoneList(
    Array.isArray(profileSource.phones) ? (profileSource.phones as string[]) : undefined,
    String(profileSource.phone ?? userPhones[0] ?? ""),
  );

  return {
    ...list,
    passwordPrefill: canShowPendingPassword ? user.pendingPassword : null,
    canShowPendingPassword,
    profile: {
      prefix: "Dr.",
      name: String(profileSource.name ?? user.name ?? ""),
      specializations: Array.isArray(profileSource.specializations)
        ? (profileSource.specializations as string[]).filter(Boolean)
        : ["General"],
      about: String(profileSource.about ?? ""),
      experienceYears: Number(profileSource.experienceYears ?? 0) || 0,
      state: String(profileSource.state ?? ""),
      city: String(profileSource.city ?? ""),
      phone: profilePhones[0] ?? "",
      phones: profilePhones,
      email: displayEmail,
      location: String(profileSource.location ?? ""),
      qualificationTitle: qualification.qualificationTitle,
      qualificationCards: qualification.qualificationCards,
      photoUrl: String(profileSource.photoUrl ?? ""),
      photoPublicId: String(profileSource.photoPublicId ?? ""),
      active: Boolean(profileSource.active),
      order: Number(profileSource.order ?? 0) || 0,
      consultationFeePaise: user.doctor?.consultationFeePaise ?? 0,
    },
  };
}

export async function approveDoctorAccount(
  userId: string,
  input: ApproveDoctorAccountInput = {},
): Promise<DoctorAccountListItem & { passwordForEmail: string }> {
  const user = await prisma.user.findFirst({
    where: { id: userId, role: "DOCTOR" },
    include: { doctor: { select: { id: true } } },
  });
  if (!user) throw new Error("Doctor account not found.");
  if (user.approvalStatus === "APPROVED" && user.isActive) {
    throw new Error("This doctor is already approved.");
  }

  const password = (input.password?.trim() || user.pendingPassword || "").trim();
  const passcode = (input.passcode?.trim() || user.passcode || "").trim();
  if (password.length < 4) {
    throw new Error("A password of at least 4 characters is required to approve.");
  }
  if (!passcode || passcode.length < 4) {
    throw new Error("A passcode of at least 4 characters is required to approve.");
  }

  if (passcode !== user.passcode) {
    const taken = await prisma.user.findFirst({
      where: { passcode, NOT: { id: user.id } },
      select: { id: true },
    });
    if (taken) throw new Error("This passcode is already in use. Choose another.");
  }

  const passwordHash = await hashPassword(password);
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      pendingPassword: password,
      passcode,
      approvalStatus: "APPROVED",
      isActive: true,
    },
    include: { doctor: { select: { id: true } } },
  });

  if (updated.doctor) {
    await prisma.doctor.update({
      where: { id: updated.doctor.id },
      data: { isActive: true },
    });
  }

  // Public landing /doctors reads CMS `active`, not Prisma approval flags.
  // Publish the linked profile on approve; it still needs a photo to appear.
  const cms = await findCmsProfileByStaffUserId(updated.id);
  if (cms) {
    await replaceItem("doctor-profile", cms.id, {
      ...cms,
      active: true,
      staffUserId: updated.id,
      staffDoctorId: updated.doctor?.id ?? null,
    } as JsonRecord);
  }

  return {
    ...toListItem(updated, cms?.id ?? null),
    passwordForEmail: password,
  };
}

export async function sendDoctorCredentialsEmail(userId: string): Promise<DoctorAccountListItem> {
  const user = await prisma.user.findFirst({
    where: { id: userId, role: "DOCTOR" },
    include: { doctor: { select: { id: true } } },
  });
  if (!user) throw new Error("Doctor account not found.");
  if (user.approvalStatus !== "APPROVED" || !user.isActive) {
    throw new Error("Approve the doctor before sending login credentials.");
  }
  if (!user.passcode) {
    throw new Error("Passcode is missing. Update the doctor account first.");
  }

  const recipientEmail = user.credentialsEmail || user.email;
  const passwordToSend =
    user.pendingPassword || "Use your existing password (or sign in with passcode)";
  await sendDoctorLoginCredentialsEmail({
    toEmail: recipientEmail,
    toName: user.name || recipientEmail,
    loginEmail: user.email,
    password: passwordToSend,
    passcode: user.passcode,
    userId: user.id,
  });

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      credentialsEmailSentAt: new Date(),
    },
    include: { doctor: { select: { id: true } } },
  });

  const cms = await findCmsProfileByStaffUserId(updated.id);
  return toListItem(updated, cms?.id ?? null);
}

export async function updateDoctorAccount(
  userId: string,
  input: UpdateDoctorAccountInput,
): Promise<DoctorAccountDetail> {
  const user = await prisma.user.findFirst({
    where: { id: userId, role: "DOCTOR" },
    include: { doctor: { select: { id: true } } },
  });
  if (!user) throw new Error("Doctor account not found.");

  const nextPasscode = input.passcode?.trim();
  if (nextPasscode) {
    const taken = await prisma.user.findFirst({
      where: { passcode: nextPasscode, NOT: { id: user.id } },
      select: { id: true },
    });
    if (taken) throw new Error("This passcode is already in use. Choose another.");
  }

  const passwordUpdate = input.password?.trim();
  let passwordHash: string | undefined;
  let pendingPassword: string | null | undefined;

  if (passwordUpdate) {
    if (passwordUpdate.length < 4) {
      throw new Error("Password must be at least 4 characters.");
    }
    if (user.approvalStatus === "APPROVED") {
      passwordHash = await hashPassword(passwordUpdate);
      pendingPassword = passwordUpdate;
    } else {
      pendingPassword = passwordUpdate;
    }
  }

  const currentEffectiveEmail = normalizeEmail(user.credentialsEmail || user.email);
  const requestedEmail = input.email ? normalizeEmail(input.email) : undefined;
  let updatedEmail: string | undefined;

  if (requestedEmail && requestedEmail !== currentEffectiveEmail) {
    if (!requestedEmail.includes("@")) {
      throw new Error("Enter a valid email address.");
    }
    if (!input.emailVerificationToken?.trim()) {
      throw new Error("Verify the new email address with OTP before saving.");
    }
    await consumeEmailVerifiedToken(requestedEmail, input.emailVerificationToken.trim());
    const emailTaken = await prisma.user.findFirst({
      where: { email: requestedEmail, NOT: { id: user.id } },
      select: { id: true },
    });
    if (emailTaken) {
      throw new Error("An account with this email already exists.");
    }
    updatedEmail = requestedEmail;
  }

  const hasPhoneUpdate = input.phones !== undefined || input.phone !== undefined;
  const normalizedPhones = hasPhoneUpdate
    ? normalizePhoneList(input.phones, input.phone)
    : undefined;

  const displayName = input.name?.trim()
    ? formatDoctorDisplayName(input.name)
    : undefined;

  await prisma.user.update({
    where: { id: user.id },
    data: {
      ...(displayName ? { name: displayName } : {}),
      ...(updatedEmail
        ? {
            email: updatedEmail,
            credentialsEmail: null,
            emailVerifiedAt: new Date(),
          }
        : {}),
      ...(normalizedPhones !== undefined
        ? {
            phone: normalizedPhones[0] ?? "",
            phones: normalizedPhones,
          }
        : {}),
      ...(nextPasscode ? { passcode: nextPasscode } : {}),
      ...(passwordHash ? { passwordHash } : {}),
      ...(pendingPassword !== undefined ? { pendingPassword } : {}),
      ...(passwordUpdate && user.approvalStatus === "APPROVED"
        ? { credentialsEmailSentAt: null }
        : {}),
    },
  });

  if (user.doctor) {
    const doctorData: {
      displayName?: string;
      consultationFeePaise?: number;
    } = {};
    if (displayName) doctorData.displayName = displayName;
    if (
      input.profile?.consultationFeePaise !== undefined &&
      Number.isInteger(input.profile.consultationFeePaise) &&
      input.profile.consultationFeePaise >= 0
    ) {
      doctorData.consultationFeePaise = input.profile.consultationFeePaise;
    }
    if (Object.keys(doctorData).length > 0) {
      await prisma.doctor.update({
        where: { id: user.doctor.id },
        data: doctorData,
      });
    }
  }

  if (input.profile) {
    const cms = await findCmsProfileByStaffUserId(user.id);
    const { consultationFeePaise: _fee, ...profileWithoutFee } = input.profile;
    void _fee;
    const profilePhones = normalizePhoneList(
      input.profile.phones ?? input.phones,
      input.profile.phone || input.phone,
    );
    const effectiveEmail = updatedEmail ?? (user.credentialsEmail || user.email);
    const payload = {
      ...profileWithoutFee,
      name: formatDoctorDisplayName(input.profile.name),
      phone: profilePhones[0] ?? "",
      phones: profilePhones,
      email: effectiveEmail,
      staffUserId: user.id,
      staffDoctorId: user.doctor?.id ?? null,
    };
    if (cms) {
      await replaceItem("doctor-profile", cms.id, payload as JsonRecord);
    } else {
      await createItem("doctor-profile", payload as JsonRecord);
    }
  } else if (updatedEmail || normalizedPhones !== undefined) {
    const cms = await findCmsProfileByStaffUserId(user.id);
    if (cms) {
      await replaceItem("doctor-profile", cms.id, {
        ...cms,
        ...(updatedEmail ? { email: updatedEmail } : {}),
        ...(normalizedPhones !== undefined
          ? { phone: normalizedPhones[0] ?? "", phones: normalizedPhones }
          : {}),
        staffUserId: user.id,
        staffDoctorId: user.doctor?.id ?? null,
      } as JsonRecord);
    }
  }

  return getDoctorAccount(userId);
}

export async function disableDoctorAccount(userId: string): Promise<DoctorAccountListItem> {
  const user = await prisma.user.findFirst({
    where: { id: userId, role: "DOCTOR" },
    include: { doctor: { select: { id: true } } },
  });
  if (!user) throw new Error("Doctor account not found.");

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      approvalStatus: "DISABLED",
      isActive: false,
    },
    include: { doctor: { select: { id: true } } },
  });

  if (updated.doctor) {
    await prisma.doctor.update({
      where: { id: updated.doctor.id },
      data: { isActive: false },
    });
  }

  const cms = await findCmsProfileByStaffUserId(updated.id);
  if (cms) {
    await replaceItem("doctor-profile", cms.id, {
      ...cms,
      active: false,
      staffUserId: updated.id,
      staffDoctorId: updated.doctor?.id ?? null,
    } as JsonRecord);
  }

  return toListItem(updated, cms?.id ?? null);
}

export async function enableDoctorAccount(userId: string): Promise<DoctorAccountListItem> {
  const user = await prisma.user.findFirst({
    where: { id: userId, role: "DOCTOR" },
    include: { doctor: { select: { id: true } } },
  });
  if (!user) throw new Error("Doctor account not found.");

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      approvalStatus: "APPROVED",
      isActive: true,
    },
    include: { doctor: { select: { id: true } } },
  });

  if (updated.doctor) {
    await prisma.doctor.update({
      where: { id: updated.doctor.id },
      data: { isActive: true },
    });
  }

  const cms = await findCmsProfileByStaffUserId(updated.id);
  if (cms) {
    await replaceItem("doctor-profile", cms.id, {
      ...cms,
      active: true,
      staffUserId: updated.id,
      staffDoctorId: updated.doctor?.id ?? null,
    } as JsonRecord);
  }

  return toListItem(updated, cms?.id ?? null);
}
