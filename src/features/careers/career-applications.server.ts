import "server-only";

import type { CareerApplication, Prisma } from "@prisma/client";
import { z } from "zod";

import {
  buildCareerResumeAccessUrl,
  uploadCareerResume,
} from "@/lib/cloudinary";
import { prisma } from "@/lib/db/prisma";
import { storefrontBaseUrl } from "@/lib/storefront-url";
import { getClinicConfig } from "@/server/integrations/brevo/config";
import { sendTransactionalEmail } from "@/server/integrations/brevo/send";
import { EMAIL_THEME } from "@/server/integrations/brevo/theme";
import { escapeHtml, sanitizeText } from "@/server/integrations/brevo/utils/html";
import {
  closingHtml,
  renderWithLayout,
} from "@/server/integrations/brevo/utils/render-email";
import { highlightBox, primaryButton } from "@/server/integrations/brevo/templates/shared/layout";

import {
  CAREER_APPLICATION_STATUSES,
  type CareerApplicationDto,
  type CareerApplicationStatus,
  type CareerResumeAccess,
} from "./career-applications.types";

const createBodySchema = z.object({
  firstName: z.string().trim().min(1, "First name is required.").max(100),
  middleName: z.string().trim().max(100).optional().default(""),
  lastName: z.string().trim().min(1, "Last name is required.").max(100),
  birthMonth: z.coerce.number().int().min(1).max(12),
  birthDay: z.coerce.number().int().min(1).max(31),
  birthYear: z.coerce.number().int().min(1900).max(new Date().getFullYear()),
  streetAddress: z.string().trim().min(1, "Street address is required.").max(300),
  streetAddressLine2: z.string().trim().max(300).optional().default(""),
  city: z.string().trim().min(1, "City is required.").max(120),
  state: z.string().trim().min(1, "State is required.").max(120),
  postalCode: z.string().trim().min(1, "Postal code is required.").max(30),
  email: z.string().trim().email("Valid email is required.").max(320),
  phone: z.string().trim().min(6, "Phone number is required.").max(30),
  linkedIn: z.string().trim().max(500).optional().default(""),
  positionApplied: z.string().trim().min(1, "Position is required.").max(120),
  heardAbout: z.string().trim().min(1, "Please select how you heard about us.").max(120),
  availableStartDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Available start date must be YYYY-MM-DD."),
  companyWebsite: z.string().trim().max(200).optional().default(""),
});

export function toCareerApplicationDto(
  record: CareerApplication,
): CareerApplicationDto {
  const fullName = [record.firstName, record.middleName, record.lastName]
    .filter(Boolean)
    .join(" ");

  return {
    id: record.id,
    firstName: record.firstName,
    middleName: record.middleName,
    lastName: record.lastName,
    fullName,
    birthMonth: record.birthMonth,
    birthDay: record.birthDay,
    birthYear: record.birthYear,
    streetAddress: record.streetAddress,
    streetAddressLine2: record.streetAddressLine2,
    city: record.city,
    state: record.state,
    postalCode: record.postalCode,
    email: record.email,
    phone: record.phone,
    linkedIn: record.linkedIn,
    positionApplied: record.positionApplied,
    heardAbout: record.heardAbout,
    availableStartDate: record.availableStartDate.toISOString().slice(0, 10),
    resumeFileName: record.resumeFileName,
    resumeMimeType: record.resumeMimeType,
    status: record.status,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

async function notifyAdminCareerApplication(record: CareerApplication): Promise<void> {
  const config = await getClinicConfig();
  const recipient = config.adminNotificationEmail || config.clinicEmail;
  if (!recipient) return;

  const baseUrl = (storefrontBaseUrl() || config.appUrl).replace(/\/$/, "");
  const adminUrl = `${baseUrl}/admin/career-applications`;
  const applicantName = [record.firstName, record.middleName, record.lastName]
    .filter(Boolean)
    .join(" ");
  const subject = `New career application: ${applicantName} (${record.positionApplied})`;

  const htmlBody = `
    <p style="margin:0 0 12px 0;">A new job application has been submitted on ${escapeHtml(config.clinicName)}.</p>
    ${highlightBox(
      [
        `<p style="margin:0 0 6px"><strong>Applicant:</strong> ${escapeHtml(applicantName)}</p>`,
        `<p style="margin:0 0 6px"><strong>Position:</strong> ${escapeHtml(record.positionApplied)}</p>`,
        `<p style="margin:0 0 6px"><strong>Email:</strong> ${escapeHtml(record.email)}</p>`,
        `<p style="margin:0 0 6px"><strong>Phone:</strong> ${escapeHtml(record.phone)}</p>`,
        `<p style="margin:0"><strong>Available from:</strong> ${escapeHtml(record.availableStartDate.toISOString().slice(0, 10))}</p>`,
      ].join(""),
    )}
    <p style="margin:0 0 14px;color:${EMAIL_THEME.muted};font-size:13px;">Résumé file: ${escapeHtml(record.resumeFileName)}</p>
    ${primaryButton("Review in Admin", adminUrl)}
    ${closingHtml(escapeHtml(config.clinicName))}
  `.trim();

  const textBody = [
    `New career application on ${sanitizeText(config.clinicName)}`,
    `Applicant: ${sanitizeText(applicantName)}`,
    `Position: ${sanitizeText(record.positionApplied)}`,
    `Email: ${record.email}`,
    `Phone: ${record.phone}`,
    `Available from: ${record.availableStartDate.toISOString().slice(0, 10)}`,
    `Review: ${adminUrl}`,
  ].join("\n");

  const rendered = await renderWithLayout(
    {
      title: "New career application",
      preheader: `${applicantName} applied for ${record.positionApplied}`,
      htmlBody,
      textBody,
    },
    subject,
    config,
  );

  await sendTransactionalEmail({
    templateKind: "career.application_admin_alert",
    toEmail: recipient,
    subject: rendered.subject,
    htmlContent: rendered.html,
    textContent: rendered.text,
    referenceId: record.id,
  });
}

export async function createCareerApplicationFromFormData(
  formData: FormData,
): Promise<CareerApplicationDto | null> {
  const rawFields: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") {
      rawFields[key] = value;
    }
  }

  const parsed = createBodySchema.safeParse(rawFields);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new Error(issue?.message || "Invalid career application fields.");
  }

  // Honeypot check: silently succeed without saving
  if (parsed.data.companyWebsite.trim().length > 0) {
    return null;
  }

  const resumeEntry = formData.get("resume");
  if (!(resumeEntry instanceof File) || resumeEntry.size <= 0) {
    throw new Error("Please upload your résumé (PDF, DOC, or DOCX).");
  }

  const uploaded = await uploadCareerResume(resumeEntry);
  const startDate = new Date(`${parsed.data.availableStartDate}T00:00:00.000Z`);
  if (Number.isNaN(startDate.getTime())) {
    throw new Error("Invalid available start date.");
  }

  const record = await prisma.careerApplication.create({
    data: {
      firstName: parsed.data.firstName,
      middleName: parsed.data.middleName,
      lastName: parsed.data.lastName,
      birthMonth: parsed.data.birthMonth,
      birthDay: parsed.data.birthDay,
      birthYear: parsed.data.birthYear,
      streetAddress: parsed.data.streetAddress,
      streetAddressLine2: parsed.data.streetAddressLine2,
      city: parsed.data.city,
      state: parsed.data.state,
      postalCode: parsed.data.postalCode,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone,
      linkedIn: parsed.data.linkedIn,
      positionApplied: parsed.data.positionApplied,
      heardAbout: parsed.data.heardAbout,
      availableStartDate: startDate,
      resumeUrl: uploaded.secureUrl || uploaded.url,
      resumePublicId: uploaded.publicId,
      resumeFileName: resumeEntry.name,
      resumeMimeType: resumeEntry.type || "application/octet-stream",
    },
  });

  void notifyAdminCareerApplication(record).catch(() => undefined);

  return toCareerApplicationDto(record);
}

export async function listCareerApplications(filters: {
  name?: string;
  email?: string;
  phone?: string;
  position?: string;
  status?: CareerApplicationStatus;
  from?: string;
  to?: string;
}): Promise<CareerApplicationDto[]> {
  const where: Prisma.CareerApplicationWhereInput = {};

  if (filters.name?.trim()) {
    const q = filters.name.trim();
    where.OR = [
      { firstName: { contains: q, mode: "insensitive" } },
      { middleName: { contains: q, mode: "insensitive" } },
      { lastName: { contains: q, mode: "insensitive" } },
    ];
  }
  if (filters.email?.trim()) {
    where.email = { contains: filters.email.trim(), mode: "insensitive" };
  }
  if (filters.phone?.trim()) {
    where.phone = { contains: filters.phone.trim(), mode: "insensitive" };
  }
  if (filters.position?.trim()) {
    where.positionApplied = filters.position.trim();
  }
  if (filters.status && CAREER_APPLICATION_STATUSES.includes(filters.status)) {
    where.status = filters.status;
  }
  if (filters.from || filters.to) {
    where.createdAt = {
      ...(filters.from ? { gte: new Date(`${filters.from}T00:00:00.000Z`) } : {}),
      ...(filters.to ? { lte: new Date(`${filters.to}T23:59:59.999Z`) } : {}),
    };
  }

  const rows = await prisma.careerApplication.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return rows.map(toCareerApplicationDto);
}

export async function updateCareerApplicationStatus(
  id: string,
  status: CareerApplicationStatus,
): Promise<CareerApplicationDto> {
  const existing = await prisma.careerApplication.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Career application not found.");
  }

  const updated = await prisma.careerApplication.update({
    where: { id },
    data: { status },
  });

  return toCareerApplicationDto(updated);
}

export async function getCareerApplicationResume(
  id: string,
): Promise<CareerResumeAccess> {
  const record = await prisma.careerApplication.findUnique({
    where: { id },
    select: {
      resumeFileName: true,
      resumeMimeType: true,
      resumePublicId: true,
    },
  });

  if (!record) {
    throw new Error("Career application not found.");
  }

  return {
    fileName: record.resumeFileName,
    mimeType: record.resumeMimeType,
    url: buildCareerResumeAccessUrl(record.resumePublicId, record.resumeMimeType),
  };
}
