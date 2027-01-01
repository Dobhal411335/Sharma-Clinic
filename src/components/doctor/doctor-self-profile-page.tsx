"use client";

import { DoctorProfileEditor } from "@/components/doctors/doctor-profile-editor";
import {
  fetchDoctorSelfAvailability,
  fetchDoctorSelfMonthCalendar,
  saveDoctorSelfAvailability,
  toggleDoctorSelfAvailabilityException,
} from "@/services/api/doctor-availability";
import {
  confirmDoctorSelfEmailVerification,
  fetchDoctorSelfProfile,
  sendDoctorSelfEmailVerification,
  updateDoctorSelfProfile,
} from "@/services/api/doctor-self";

export function DoctorSelfProfilePage() {
  return (
    <DoctorProfileEditor
      mode="doctor"
      loadAccount={() => fetchDoctorSelfProfile()}
      saveAccount={(input) =>
        updateDoctorSelfProfile({
          name: input.name,
          email: input.email,
          emailVerificationToken: input.emailVerificationToken,
          phone: input.phone,
          phones: input.phones,
          profile: input.profile,
        }).then(() => undefined)
      }
      sendEmailOtp={(email) =>
        sendDoctorSelfEmailVerification(email).then(() => undefined)
      }
      confirmEmailOtp={(email, otp) =>
        confirmDoctorSelfEmailVerification(email, otp)
      }
      loadAvailability={() => fetchDoctorSelfAvailability()}
      saveAvailability={(payload) =>
        saveDoctorSelfAvailability(payload).then(() => undefined)
      }
      loadMonthCalendar={(month) => fetchDoctorSelfMonthCalendar(month)}
      toggleAvailabilityException={(payload) =>
        toggleDoctorSelfAvailabilityException(payload)
      }
    />
  );
}
