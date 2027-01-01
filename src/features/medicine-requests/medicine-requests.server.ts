import "server-only";

import type { MedicineRequest, Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import {
  MEDICINE_REQUEST_STATUSES,
  medicineRequestFormSchema,
  type MedicineRequestDto,
  type MedicineRequestStatus,
} from "@/types/medicine-request";

export function toMedicineRequestDto(record: MedicineRequest): MedicineRequestDto {
  return {
    id: record.id,
    firstName: record.firstName,
    lastName: record.lastName,
    contactNumber: record.contactNumber,
    email: record.email,
    contactAddress: record.contactAddress,
    requiredMedicine: record.requiredMedicine,
    additionalInfo: record.additionalInfo,
    prescriptionUrl: record.prescriptionUrl,
    prescriptionPublicId: record.prescriptionPublicId,
    prescriptionFileName: record.prescriptionFileName,
    prescriptionMimeType: record.prescriptionMimeType,
    status: record.status,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export async function createMedicineRequest(input: {
  firstName: string;
  lastName: string;
  contactNumber: string;
  email: string;
  contactAddress: string;
  requiredMedicine: string;
  additionalInfo?: string;
  prescriptionUrl: string;
  prescriptionPublicId: string;
  prescriptionFileName: string;
  prescriptionMimeType: string;
}): Promise<MedicineRequestDto> {
  const parsed = medicineRequestFormSchema.safeParse({
    firstName: input.firstName,
    lastName: input.lastName,
    contactNumber: input.contactNumber,
    email: input.email,
    contactAddress: input.contactAddress,
    requiredMedicine: input.requiredMedicine,
    additionalInfo: input.additionalInfo ?? "",
  });
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new Error(issue?.message || "Invalid medicine request details.");
  }

  const record = await prisma.medicineRequest.create({
    data: {
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      contactNumber: parsed.data.contactNumber,
      email: parsed.data.email.toLowerCase(),
      contactAddress: parsed.data.contactAddress,
      requiredMedicine: parsed.data.requiredMedicine,
      additionalInfo: parsed.data.additionalInfo ?? "",
      prescriptionUrl: input.prescriptionUrl,
      prescriptionPublicId: input.prescriptionPublicId,
      prescriptionFileName: input.prescriptionFileName,
      prescriptionMimeType: input.prescriptionMimeType,
      status: "NEW",
    },
  });

  return toMedicineRequestDto(record);
}

export async function listMedicineRequests(filters: {
  name?: string;
  email?: string;
  phone?: string;
  status?: string;
  from?: string;
  to?: string;
}): Promise<MedicineRequestDto[]> {
  const where: Prisma.MedicineRequestWhereInput = {};

  if (filters.name?.trim()) {
    const term = filters.name.trim();
    where.OR = [
      { firstName: { contains: term, mode: "insensitive" } },
      { lastName: { contains: term, mode: "insensitive" } },
    ];
  }
  if (filters.email?.trim()) {
    where.email = { contains: filters.email.trim(), mode: "insensitive" };
  }
  if (filters.phone?.trim()) {
    where.contactNumber = { contains: filters.phone.trim(), mode: "insensitive" };
  }
  if (
    filters.status &&
    MEDICINE_REQUEST_STATUSES.includes(filters.status as MedicineRequestStatus)
  ) {
    where.status = filters.status as MedicineRequestStatus;
  }
  if (filters.from || filters.to) {
    where.createdAt = {
      ...(filters.from ? { gte: new Date(filters.from) } : {}),
      ...(filters.to ? { lte: new Date(filters.to) } : {}),
    };
  }

  const rows = await prisma.medicineRequest.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 250,
  });

  return rows.map(toMedicineRequestDto);
}

export async function updateMedicineRequestStatus(
  id: string,
  status: MedicineRequestStatus,
): Promise<MedicineRequestDto> {
  if (!MEDICINE_REQUEST_STATUSES.includes(status)) {
    throw new Error("Invalid medicine request status.");
  }

  const existing = await prisma.medicineRequest.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Medicine request not found.");
  }

  const updated = await prisma.medicineRequest.update({
    where: { id },
    data: { status },
  });

  return toMedicineRequestDto(updated);
}
