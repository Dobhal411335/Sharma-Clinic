import type { Metadata } from "next";

import { CareerResumePage } from "@/components/admin/careers/career-resume-page";

export const metadata: Metadata = { title: "Applicant Résumé" };

export default async function Page(context: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await context.params;
  return <CareerResumePage applicationId={id} />;
}
