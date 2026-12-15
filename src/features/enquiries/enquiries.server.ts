import "server-only";

import type { Enquiry, Prisma } from "@prisma/client";
import { z } from "zod";

import { prisma } from "@/lib/db/prisma";
import { storefrontBaseUrl } from "@/lib/storefront-url";
import { getClinicConfig } from "@/server/integrations/brevo/config";
import { sendTransactionalEmail } from "@/server/integrations/brevo/send";
import { escapeHtml, sanitizeText } from "@/server/integrations/brevo/utils/html";
import {
  closingHtml,
  renderWithLayout,
} from "@/server/integrations/brevo/utils/render-email";
import {
  highlightBox,
  primaryButton,
} from "@/server/integrations/brevo/templates/shared/layout";
import {
  ENQUIRY_STATUSES,
  type EnquiryDto,
  type EnquiryStatus,
} from "@/types/enquiry";

const createEnquirySchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(200),
  email: z.string().trim().email("Valid email is required.").max(320),
  phone: z.string().trim().max(40).optional().default(""),
  subject: z.string().trim().max(250).optional().default(""),
  message: z.string().trim().min(1, "Message is required.").max(5000),
  website: z.string().trim().max(200).optional().default(""),
});

export function toEnquiryDto(record: Enquiry): EnquiryDto {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    phone: record.phone,
    subject: record.subject,
    message: record.message,
    source: record.source,
    status: record.status,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

async function notifyAdminEnquiry(record: Enquiry): Promise<void> {
  const config = await getClinicConfig();
  const recipient = config.adminNotificationEmail || config.clinicEmail;
  if (!recipient) return;

  const baseUrl = (storefrontBaseUrl() || config.appUrl).replace(/\/$/, "");
  const adminUrl = `${baseUrl}/admin/contact-page-enquiry`;
  const subject = `New contact enquiry from ${record.name}`;

  const htmlBody = `
    <p style="margin:0 0 12px 0;">A new contact page enquiry was submitted on ${escapeHtml(config.clinicName)}.</p>
    ${highlightBox(
      [
        `<p style="margin:0 0 6px"><strong>Name:</strong> ${escapeHtml(record.name)}</p>`,
        `<p style="margin:0 0 6px"><strong>Email:</strong> ${escapeHtml(record.email)}</p>`,
        record.phone
          ? `<p style="margin:0 0 6px"><strong>Phone:</strong> ${escapeHtml(record.phone)}</p>`
          : "",
        record.subject
          ? `<p style="margin:0 0 6px"><strong>Subject:</strong> ${escapeHtml(record.subject)}</p>`
          : "",
        `<p style="margin:0"><strong>Message:</strong><br/>${escapeHtml(record.message).replace(/\n/g, "<br/>")}</p>`,
      ]
        .filter(Boolean)
        .join(""),
    )}
    ${primaryButton("View in Admin", adminUrl)}
    ${closingHtml(escapeHtml(config.clinicName))}
  `.trim();

  const textBody = [
    `New contact enquiry on ${sanitizeText(config.clinicName)}`,
    `Name: ${sanitizeText(record.name)}`,
    `Email: ${record.email}`,
    record.phone ? `Phone: ${record.phone}` : "",
    record.subject ? `Subject: ${sanitizeText(record.subject)}` : "",
    "",
    sanitizeText(record.message),
    "",
    `View in Admin: ${adminUrl}`,
  ]
    .filter(Boolean)
    .join("\n");

  const rendered = await renderWithLayout(
    {
      title: "New contact enquiry",
      preheader: `${record.name}: ${record.message.slice(0, 100)}`,
      htmlBody,
      textBody,
    },
    subject,
    config,
  );

  await sendTransactionalEmail({
    templateKind: "enquiry.contact_admin_alert",
    toEmail: recipient,
    subject: rendered.subject,
    htmlContent: rendered.html,
    textContent: rendered.text,
    referenceId: record.id,
  });
}

export async function createPublicEnquiry(
  rawBody: unknown,
): Promise<EnquiryDto | null> {
  const parsed = createEnquirySchema.safeParse(rawBody);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new Error(issue?.message || "Invalid enquiry payload.");
  }

  // Honeypot field check
  if (parsed.data.website.trim().length > 0) {
    return null;
  }

  const record = await prisma.enquiry.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone.trim() || null,
      subject: parsed.data.subject.trim() || null,
      message: parsed.data.message,
      source: "WEBSITE_IN",
      status: "NEW",
    },
  });

  void notifyAdminEnquiry(record).catch(() => undefined);

  return toEnquiryDto(record);
}

export async function listEnquiries(filters: {
  name?: string;
  email?: string;
  phone?: string;
  from?: string;
  to?: string;
}): Promise<EnquiryDto[]> {
  const where: Prisma.EnquiryWhereInput = {};

  if (filters.name?.trim()) {
    where.name = { contains: filters.name.trim(), mode: "insensitive" };
  }
  if (filters.email?.trim()) {
    where.email = { contains: filters.email.trim(), mode: "insensitive" };
  }
  if (filters.phone?.trim()) {
    where.phone = { contains: filters.phone.trim(), mode: "insensitive" };
  }
  if (filters.from || filters.to) {
    where.createdAt = {
      ...(filters.from ? { gte: new Date(filters.from) } : {}),
      ...(filters.to ? { lte: new Date(filters.to) } : {}),
    };
  }

  const rows = await prisma.enquiry.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 250,
  });

  return rows.map(toEnquiryDto);
}

export async function updateEnquiryStatus(
  id: string,
  status: EnquiryStatus,
): Promise<EnquiryDto> {
  if (!ENQUIRY_STATUSES.includes(status)) {
    throw new Error("Invalid enquiry status.");
  }

  const existing = await prisma.enquiry.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Enquiry not found.");
  }

  const updated = await prisma.enquiry.update({
    where: { id },
    data: { status },
  });

  return toEnquiryDto(updated);
}
