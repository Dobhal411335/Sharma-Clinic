import type { StaffApprovalStatus } from "@prisma/client";

import type { DoctorQualificationCard } from "@/types/doctors";

export type DoctorAccountListItem = {
  id: string;
  doctorId: string | null;
  cmsProfileId: string | null;
  name: string;
  email: string;
  phone: string;
  phones: string[];
  passcode: string;
  pendingPassword: string | null;
  approvalStatus: StaffApprovalStatus;
  isActive: boolean;
  credentialsSent: boolean;
  credentialsEmailSentAt: string | null;
  createdAt: string;
};

export type DoctorAccountDetail = DoctorAccountListItem & {
  passwordPrefill: string | null;
  canShowPendingPassword: boolean;
  profile: {
    prefix: string;
    name: string;
    specializations: string[];
    about: string;
    experienceYears: number;
    state: string;
    city: string;
    phone: string;
    phones: string[];
    email: string;
    location: string;
    qualificationTitle: string;
    qualificationCards: DoctorQualificationCard[];
    photoUrl: string;
    photoPublicId: string;
    active: boolean;
    order: number;
    consultationFeePaise: number;
  };
};

export type CreateDoctorAccountInput = {
  name: string;
  email: string;
  phone: string;
  phones?: string[];
  password: string;
  passcode: string;
  emailVerificationToken: string;
};

export type ApproveDoctorAccountInput = {
  password?: string;
  passcode?: string;
};

export type UpdateDoctorAccountInput = {
  name?: string;
  email?: string;
  emailVerificationToken?: string;
  phone?: string;
  phones?: string[];
  password?: string;
  passcode?: string;
  profile?: {
    prefix?: string;
    name: string;
    specializations: string[];
    about: string;
    experienceYears: number;
    state: string;
    city: string;
    phone: string;
    phones?: string[];
    email: string;
    location: string;
    qualificationTitle: string;
    qualificationCards: DoctorQualificationCard[];
    photoUrl: string;
    photoPublicId: string;
    active: boolean;
    order?: number;
    consultationFeePaise?: number;
  };
};
