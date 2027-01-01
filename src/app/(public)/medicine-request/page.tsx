import type { Metadata } from "next";

import { MedicineRequestForm } from "@/components/medicine-request/medicine-request-form";

export const metadata: Metadata = {
  title: "Medicine Request",
  description:
    "Submit your medicine requirements and upload your doctor's prescription for assistance from our clinic support team.",
};

export default function MedicineRequestPage() {
  return (
    <main className="min-h-[calc(100vh-8rem)] bg-gradient-to-b from-soft-mint/35 via-background to-background py-10 sm:py-14">
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
        <MedicineRequestForm />
      </div>
    </main>
  );
}
