import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import Image from "next/image";

const HIGHLIGHTS = [
  "Private, comfortable consultation rooms for individuals and families",
  "Clear explanation of diagnoses, prescriptions, and next steps",
  "Continuity of care across routine check-ups and specialist visits",
] as const;

export function AboutClinicSection() {
  return (
    <section id="about" className="bg-warm-cream py-16 lg:py-20">
      <div className="mx-auto grid max-w-[1290px] grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm p-2">
            <Image
            width={250}
            height={250}
             src="images/about-us.jpg"
              alt="Modern reception and waiting area inside Sharma Multispeciality Clinic"
              className="aspect-[4/3] rounded-2xl w-full object-cover hover:scale-105 transition duration-300"
            />
          </div>
        </div>

        <div className="flex flex-col items-start gap-5 lg:col-span-6">
          <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
            ABOUT SHARMA CLINIC
          </span>
          <h2 className="font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
            Healthcare Built Around You and Your Family.
          </h2>
          <p className="max-w-prose text-[17px] leading-[28px] text-on-surface-muted">
            Sharma Multispeciality Clinic is committed to providing accessible,
            personalised healthcare in a calm, welcoming outpatient setting—without
            the rush or crowds of large hospitals.
          </p>

          <ul className="flex flex-col gap-3 pt-1">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-soft-mint text-primary">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="text-[15px] leading-6 text-on-surface">
                  {item}
                </span>
              </li>
            ))}
          </ul>

          <div className="pt-2">
            <Link
              href="/doctors"
              className="group inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-primary bg-primary px-6 py-3 text-[13px] font-semibold text-white shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-secondary hover:bg-secondary hover:shadow-md focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none active:scale-[0.98]"
            >
              <span>Meet Our Doctors</span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-white transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
