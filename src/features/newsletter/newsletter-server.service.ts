import "server-only";

import crypto from "node:crypto";

import { prisma } from "@/lib/db/prisma";
import { storefrontBaseUrl } from "@/lib/storefront-url";
import { getClinicConfig } from "@/server/integrations/brevo/config";
import { sendTransactionalEmail } from "@/server/integrations/brevo/send";
import { EMAIL_THEME } from "@/server/integrations/brevo/theme";
import { escapeHtml } from "@/server/integrations/brevo/utils/html";
import {
  closingHtml,
  renderWithLayout,
} from "@/server/integrations/brevo/utils/render-email";
import { primaryButton } from "@/server/integrations/brevo/templates/shared/layout";

export async function sendNewsletterWelcomeEmail(input: {
  email: string;
  unsubscribeToken: string;
  subscriberId: string;
}): Promise<void> {
  const config = await getClinicConfig();
  const baseUrl = (storefrontBaseUrl() || config.appUrl).replace(/\/$/, "");
  const unsubscribeUrl = `${baseUrl}/unsubscribe?token=${encodeURIComponent(input.unsubscribeToken)}`;
  const subject = `Welcome to ${config.clinicName} updates`;

  const htmlBody = `
    <p style="margin:0 0 12px 0;">Thank you for subscribing to ${escapeHtml(config.clinicName)} updates.</p>
    <p style="margin:0 0 16px 0;">You will receive clinic announcements, skincare tips, and seasonal care updates directly in your inbox.</p>
    ${primaryButton("Visit our website", baseUrl)}
    <p style="margin:16px 0 0 0;color:${EMAIL_THEME.muted};font-size:12px;">
      If you ever wish to stop receiving these emails, you can
      <a href="${escapeHtml(unsubscribeUrl)}" style="color:${EMAIL_THEME.primary};text-decoration:underline;">unsubscribe here</a>.
    </p>
    ${closingHtml(escapeHtml(config.clinicName))}
  `.trim();

  const textBody = [
    `Thank you for subscribing to ${config.clinicName} updates.`,
    "",
    "You will receive clinic announcements, skincare tips, and seasonal care updates.",
    `Visit us: ${baseUrl}`,
    `Unsubscribe: ${unsubscribeUrl}`,
  ].join("\n");

  const rendered = await renderWithLayout(
    {
      title: "Newsletter subscription confirmed",
      preheader: `You are subscribed to ${config.clinicName} updates.`,
      htmlBody,
      textBody,
    },
    subject,
    config,
  );

  await sendTransactionalEmail({
    templateKind: "newsletter.welcome",
    toEmail: input.email,
    subject: rendered.subject,
    htmlContent: rendered.html,
    textContent: rendered.text,
    headers: {
      "List-Unsubscribe": `<${unsubscribeUrl}>`,
    },
    referenceId: input.subscriberId,
  });
}

export async function subscribeNewsletterEmail(input: {
  email: string;
  siteCode?: string;
}): Promise<{ id: string; email: string; alreadySubscribed: boolean }> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const siteCode = (input.siteCode?.trim() || "IN").toUpperCase();

  const existing = await prisma.newsletterSubscriber.findUnique({
    where: { email: normalizedEmail },
    select: {
      id: true,
      email: true,
      status: true,
      unsubscribeToken: true,
    },
  });

  if (existing && existing.status === "SUBSCRIBED") {
    return {
      id: existing.id,
      email: existing.email,
      alreadySubscribed: true,
    };
  }

  const freshToken = crypto.randomUUID();

  const subscriber = existing
    ? await prisma.newsletterSubscriber.update({
        where: { id: existing.id },
        data: {
          status: "SUBSCRIBED",
          siteCode,
          unsubscribeToken: freshToken,
          subscribedAt: new Date(),
          unsubscribedAt: null,
        },
        select: { id: true, email: true, unsubscribeToken: true },
      })
    : await prisma.newsletterSubscriber.create({
        data: {
          email: normalizedEmail,
          siteCode,
          status: "SUBSCRIBED",
          unsubscribeToken: freshToken,
        },
        select: { id: true, email: true, unsubscribeToken: true },
      });

  void sendNewsletterWelcomeEmail({
    email: subscriber.email,
    unsubscribeToken: subscriber.unsubscribeToken,
    subscriberId: subscriber.id,
  }).catch(() => undefined);

  return {
    id: subscriber.id,
    email: subscriber.email,
    alreadySubscribed: false,
  };
}

export async function unsubscribeByToken(
  token: string,
): Promise<{ email: string }> {
  const cleanToken = token.trim();
  if (!cleanToken) {
    throw new Error("Unsubscribe token is required.");
  }

  const subscriber = await prisma.newsletterSubscriber.findUnique({
    where: { unsubscribeToken: cleanToken },
    select: { id: true, email: true, status: true },
  });

  if (!subscriber) {
    throw new Error("This unsubscribe link is invalid or has expired.");
  }

  if (subscriber.status !== "UNSUBSCRIBED") {
    await prisma.newsletterSubscriber.update({
      where: { id: subscriber.id },
      data: {
        status: "UNSUBSCRIBED",
        unsubscribedAt: new Date(),
      },
    });
  }

  return { email: subscriber.email };
}

export interface AdminNewsletterSubscriberDto {
  id: string;
  email: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export async function listActiveNewsletterSubscribers(): Promise<
  AdminNewsletterSubscriberDto[]
> {
  const rows = await prisma.newsletterSubscriber.findMany({
    where: { status: "SUBSCRIBED" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return rows.map((row) => ({
    id: row.id,
    email: row.email,
    isActive: row.status === "SUBSCRIBED",
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

function stripHtmlTags(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function sendPromotionalEmailBatch(input: {
  recipients: string[];
  subject: string;
  messageHtml: string;
}): Promise<{
  sentCount: number;
  failedCount: number;
  totalRecipients: number;
}> {
  const recipients = Array.from(
    new Set(input.recipients.map((e) => e.trim().toLowerCase()).filter(Boolean)),
  );
  if (recipients.length === 0) {
    throw new Error("At least one recipient must be specified.");
  }

  const config = await getClinicConfig();
  const baseUrl = (storefrontBaseUrl() || config.appUrl).replace(/\/$/, "");

  const subscriberRows = await prisma.newsletterSubscriber.findMany({
    where: { email: { in: recipients }, status: "SUBSCRIBED" },
    select: { id: true, email: true, unsubscribeToken: true },
  });
  const tokenMap = new Map<string, { id: string; token: string }>();
  for (const sub of subscriberRows) {
    tokenMap.set(sub.email.toLowerCase(), {
      id: sub.id,
      token: sub.unsubscribeToken,
    });
  }

  const plainBody = stripHtmlTags(input.messageHtml);
  let sentCount = 0;
  let failedCount = 0;

  for (const recipientEmail of recipients) {
    const match = tokenMap.get(recipientEmail);
    const unsubscribeUrl = match
      ? `${baseUrl}/unsubscribe?token=${encodeURIComponent(match.token)}`
      : `${baseUrl}/unsubscribe`;

    const htmlBody = `
      <div style="margin:0 0 18px 0;">${input.messageHtml}</div>
      <p style="margin:20px 0 0 0;padding-top:14px;border-top:1px solid ${EMAIL_THEME.border};color:${EMAIL_THEME.muted};font-size:12px;">
        You received this email because you subscribed to ${escapeHtml(config.clinicName)} updates.
        <a href="${escapeHtml(unsubscribeUrl)}" style="color:${EMAIL_THEME.primary};text-decoration:underline;">Unsubscribe</a>
      </p>
      ${closingHtml(escapeHtml(config.clinicName))}
    `.trim();

    const textBody = [
      plainBody,
      "",
      `---`,
      `Unsubscribe: ${unsubscribeUrl}`,
    ].join("\n");

    try {
      const rendered = await renderWithLayout(
        {
          title: input.subject,
          preheader: plainBody.slice(0, 120) || input.subject,
          htmlBody,
          textBody,
        },
        input.subject,
        config,
      );

      await sendTransactionalEmail({
        templateKind: "newsletter.promotional",
        toEmail: recipientEmail,
        subject: rendered.subject,
        htmlContent: rendered.html,
        textContent: rendered.text,
        headers: {
          "List-Unsubscribe": `<${unsubscribeUrl}>`,
        },
        referenceId: match?.id ?? null,
      });
      sentCount++;
    } catch {
      failedCount++;
    }
  }

  return {
    sentCount,
    failedCount,
    totalRecipients: recipients.length,
  };
}
