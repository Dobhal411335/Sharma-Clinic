import { ClipboardCheck, Clock, HeartHandshake, LayoutGrid } from "lucide-react";

const REASONS = [
  {
    icon: HeartHandshake,
    title: "Unhurried Consultations",
    description:
      "Dedicated time to hear your concerns thoroughly and answer every question.",
  },
  {
    icon: LayoutGrid,
    title: "Coordinated Care",
    description:
      "Seamless referrals between skin, general medicine, mental health, and pediatrics.",
  },
  {
    icon: ClipboardCheck,
    title: "Tailored Follow-Up Plans",
    description:
      "Practical, step-by-step guidance built around your daily routine and history.",
  },
  {
    icon: Clock,
    title: "Transparent Timings",
    description:
      "Consistent morning and evening clinic hours with prompt confirmation.",
  },
] as const;

export function WhyChooseSection() {
  return (  
    <section className="bg-warm-cream py-16 lg:py-20">
      <div className="mx-auto grid max-w-[1290px] grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-xl border border-border bg-warm-cream shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://lh3.googleusercontent.com/aida/ALJJyrDyMBUeFXstuSuWy54LKvkUGJoNIZK4ZnRvDTPDfDXLNV7AR8cXyTp3HsS-jFG3tmnFIP7Vs0zDTq43b_orCJFO-C30VgYn2D-Lg0VXZfhGuumv65NzNNgWFqGpygijTDV2S790M8G_vBGIZZvgro6yisW5ppK-r1kNbowZJI7dFoDpKOsPhy93gYbetLHiVWCIngpT_GuqV57OqoI1sannE6LnBBqwsBEQfsJ5fJaW8mjWbJ8KCcsjx5nXd3Fyy4Y"
              alt="Doctor listening attentively to a patient during a clinic consultation"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-6">
          <div>
            <span className="text-[12px] font-semibold uppercase tracking-[0.75px] text-secondary">
              WHY CHOOSE US
            </span>
            <h2 className="mt-2 font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-primary sm:text-[38px] sm:leading-[46px] sm:tracking-[-0.5px]">
              Why Patients Choose Sharma Multispeciality Clinic.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {REASONS.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="flex flex-col gap-3 rounded-lg border border-border bg-warm-cream p-5"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-md bg-soft-mint text-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-display text-[14px] font-semibold leading-5 text-on-surface">
                  {title}
                </h3>
                <p className="text-[13px] leading-5 text-on-surface-muted">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
