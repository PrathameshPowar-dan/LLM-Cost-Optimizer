import "server-only";
import { Resend } from "resend";
import { prisma } from "@/lib/db";
import { siteUrl } from "@/lib/site-url";
import { buildLeadEmail } from "./email-content";
import type { LeadEmail, NewLead } from "./run";

export async function saveLead(lead: NewLead): Promise<string> {
  const created = await prisma.lead.create({ data: lead, select: { id: true } });
  return created.id;
}

export async function markEmailSent(leadId: string): Promise<void> {
  await prisma.lead.update({ where: { id: leadId }, data: { emailSent: true } });
}

export function emailsSentTo(email: string, since: Date): Promise<number> {
  return prisma.lead.count({ where: { email, emailSent: true, createdAt: { gte: since } } });
}

export function emailsSentSince(since: Date): Promise<number> {
  return prisma.lead.count({ where: { emailSent: true, createdAt: { gte: since } } });
}

export function createEmailSender(): ((email: LeadEmail) => Promise<void>) | null {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) return null;
  const resend = new Resend(apiKey);

  return async (email) => {
    const content = buildLeadEmail(email, siteUrl());
    const { error } = await resend.emails.send(
      { from, to: email.to, subject: content.subject, text: content.text, html: content.html },
      { idempotencyKey: `lead-${email.report.id}-${email.to}-${email.intent}` },
    );
    if (error) throw new Error(`Resend: ${error.name}: ${error.message}`);
  };
}
