"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";

import {
  DoctorsAppointmentBar,
  type DoctorSearchFilters,
  type DoctorTimingFilter,
} from "@/components/doctors/doctors-appointment-bar";
import { DoctorsGridSection } from "@/components/doctors/doctors-grid-section";
import {
  formatDoctorDisplayName,
  type DoctorProfile,
  type DoctorProfileFacets,
} from "@/types/doctors";
import type { DoctorWeekSchedule } from "@/types/doctors-availability";

type DoctorsDirectoryProps = {
  doctors: DoctorProfile[];
  facets: DoctorProfileFacets;
  schedulesByDoctorId?: Record<string, DoctorWeekSchedule>;
};

const EMPTY_FILTERS: DoctorSearchFilters = {
  name: "",
  speciality: "",
  state: "",
  city: "",
  timing: "",
};

function normalizeTiming(value: string): DoctorTimingFilter {
  const v = value.trim().toLowerCase();
  if (v === "morning" || v === "afternoon" || v === "evening") return v;
  return "";
}

function normalizeFilters(filters: DoctorSearchFilters): DoctorSearchFilters {
  return {
    name: filters.name.trim(),
    speciality: filters.speciality.trim(),
    state: filters.state.trim(),
    city: filters.city.trim(),
    timing: normalizeTiming(filters.timing),
  };
}

function hasFilters(filters: DoctorSearchFilters): boolean {
  const normalized = normalizeFilters(filters);
  return Boolean(
    normalized.name ||
      normalized.speciality ||
      normalized.state ||
      normalized.city ||
      normalized.timing,
  );
}

function matchesTimingPeriod(
  startTimeLocal: string,
  timing: Exclude<DoctorTimingFilter, "">,
): boolean {
  const hour = Number(startTimeLocal.split(":")[0] ?? 0);
  if (timing === "morning") return hour < 12;
  if (timing === "afternoon") return hour >= 12 && hour < 17;
  return hour >= 17;
}

function matchesDoctor(
  doctor: DoctorProfile,
  filters: DoctorSearchFilters,
  schedulesByDoctorId: Record<string, DoctorWeekSchedule>,
): boolean {
  const { name, speciality, city, state, timing } = normalizeFilters(filters);

  if (name && !profileSearchText(doctor).includes(name.toLowerCase())) {
    return false;
  }
  if (
    speciality &&
    !doctor.specializations.some(
      (item) => item.toLowerCase() === speciality.toLowerCase(),
    )
  ) {
    return false;
  }
  if (state && doctor.state.toLowerCase() !== state.toLowerCase()) {
    return false;
  }
  if (city && doctor.city.toLowerCase() !== city.toLowerCase()) {
    return false;
  }
  if (timing) {
    const schedule = schedulesByDoctorId[doctor.id];
    if (!schedule) return false;
    const hasMatchingWindow = schedule.days.some((day) =>
      day.windows.some(
        (win) =>
          win.available &&
          win.slotsRemaining > 0 &&
          matchesTimingPeriod(win.startTimeLocal, timing),
      ),
    );
    if (!hasMatchingWindow) return false;
  }

  return true;
}

function uniqueSorted(values: Iterable<string>): string[] {
  const seen = new Map<string, string>();
  for (const value of values) {
    const trimmed = value.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) seen.set(key, trimmed);
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b));
}

/** Filter options from the same doctor records shown in the profile modal. */
function facetsFromDoctors(doctors: DoctorProfile[]): DoctorProfileFacets {
  const stateLabels = new Map<string, string>();
  const citiesByState = new Map<string, string[]>();

  for (const doctor of doctors) {
    const state = doctor.state.trim();
    const city = doctor.city.trim();
    if (!state) continue;
    const stateKey = state.toLowerCase();
    if (!stateLabels.has(stateKey)) stateLabels.set(stateKey, state);
    const cities = citiesByState.get(stateKey) ?? [];
    if (city) cities.push(city);
    citiesByState.set(stateKey, cities);
  }

  const states = uniqueSorted(stateLabels.values());
  return {
    specialities: uniqueSorted(doctors.flatMap((doctor) => doctor.specializations)),
    states,
    citiesByState: Object.fromEntries(
      states.map((state) => [
        state,
        uniqueSorted(citiesByState.get(state.toLowerCase()) ?? []),
      ]),
    ),
  };
}

function profileSearchText(doctor: DoctorProfile): string {
  const qualificationBits = [
    doctor.qualificationTitle,
    ...(doctor.qualificationCards ?? []).flatMap((card) => [
      card.heading,
      ...card.descriptions.map((html) => html.replace(/<[^>]*>/g, " ")),
    ]),
  ];

  return [
    doctor.name,
    formatDoctorDisplayName(doctor.name),
    ...doctor.specializations,
    doctor.location,
    doctor.city,
    doctor.state,
    ...qualificationBits,
    doctor.about.replace(/<[^>]*>/g, " "),
    doctor.experienceYears > 0 ? `${doctor.experienceYears}` : "",
  ]
    .join(" ")
    .toLowerCase();
}

const TIMING_LABELS: Record<Exclude<DoctorTimingFilter, "">, string> = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
};

function formatFilterSummary(filters: DoctorSearchFilters): string {
  const parts = [
    filters.name.trim() || null,
    filters.timing ? TIMING_LABELS[filters.timing] : null,
    filters.speciality.trim() || null,
    filters.city.trim() || null,
    filters.state.trim() || null,
  ].filter(Boolean);
  return parts.join(" · ");
}

function filtersFromSearchParams(
  params: URLSearchParams,
): DoctorSearchFilters | null {
  const next: DoctorSearchFilters = {
    name: params.get("name")?.trim() ?? "",
    speciality: params.get("speciality")?.trim() ?? "",
    state: params.get("state")?.trim() ?? "",
    city: params.get("city")?.trim() ?? "",
    timing: normalizeTiming(params.get("timing") ?? ""),
  };
  return hasFilters(next) ? next : null;
}

export function DoctorsDirectory({
  doctors,
  facets,
  schedulesByDoctorId = {},
}: DoctorsDirectoryProps) {
  const searchParams = useSearchParams();
  const initialFromUrl = useMemo(
    () => filtersFromSearchParams(searchParams),
    [searchParams],
  );
  const [draft, setDraft] = useState<DoctorSearchFilters>(
    () => initialFromUrl ?? EMPTY_FILTERS,
  );
  const [applied, setApplied] = useState<DoctorSearchFilters>(
    () => initialFromUrl ?? EMPTY_FILTERS,
  );
  const [selectKey, setSelectKey] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [isPending, startTransition] = useTransition();
  const searchTimeoutRef = useRef<number | null>(null);
  const appliedUrlKeyRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current != null) {
        window.clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const key = searchParams.toString();
    if (appliedUrlKeyRef.current === key) return;
    appliedUrlKeyRef.current = key;
    const fromUrl = filtersFromSearchParams(searchParams);
    if (!fromUrl) return;
    setDraft(fromUrl);
    setApplied(fromUrl);
    setSelectKey((value) => value + 1);
  }, [searchParams]);

  const liveFacets = useMemo(() => facetsFromDoctors(doctors), [doctors]);
  const filteredDoctors = doctors.filter((doctor) =>
    matchesDoctor(doctor, applied, schedulesByDoctorId),
  );
  const hasActiveFilter = hasFilters(applied);
  const showSkeleton = isSearching || isPending;

  const runSearch = (nextFilters: DoctorSearchFilters) => {
    const normalized = normalizeFilters(nextFilters);
    setDraft({
      name: nextFilters.name,
      timing: normalized.timing,
      speciality: normalized.speciality,
      state: normalized.state,
      city: normalized.city,
    });

    if (searchTimeoutRef.current != null) {
      window.clearTimeout(searchTimeoutRef.current);
    }

    setIsSearching(true);
    searchTimeoutRef.current = window.setTimeout(() => {
      startTransition(() => {
        setApplied(normalized);
        setIsSearching(false);
      });
    }, 220);
  };

  const handleFiltersChange = (nextFilters: DoctorSearchFilters) => {
    runSearch(nextFilters);
  };

  const handleReset = () => {
    setDraft(EMPTY_FILTERS);
    setSelectKey((key) => key + 1);
    runSearch(EMPTY_FILTERS);
  };

  return (
    <>
      <DoctorsAppointmentBar
        filters={draft}
        facets={
          liveFacets.specialities.length > 0 || liveFacets.states.length > 0
            ? liveFacets
            : facets
        }
        resultCount={filteredDoctors.length}
        onFiltersChange={handleFiltersChange}
        onReset={handleReset}
        hasActiveFilter={hasActiveFilter || hasFilters(draft)}
        isSearching={showSkeleton}
        selectKey={selectKey}
      />
      <DoctorsGridSection
        doctors={filteredDoctors}
        isLoading={showSkeleton}
        hasActiveFilter={hasActiveFilter}
        searchQuery={formatFilterSummary(applied)}
        onResetFilter={handleReset}
      />
    </>
  );
}
