"use client";

import { useEffect, useRef } from "react";

const TRUSTMARY_SCRIPT_SRC = "https://widget.trustmary.com/VF9ZPIY-w";

export function TrustmaryReviewsWidget() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Guard against React Strict Mode double-mounting the external script.
    if (container.querySelector(`script[src="${TRUSTMARY_SCRIPT_SRC}"]`)) {
      return;
    }

    const script = document.createElement("script");
    script.src = TRUSTMARY_SCRIPT_SRC;
    script.async = true;
    container.appendChild(script);
  }, []);

  return (
    <section
      aria-label="Google Reviews"
      className="bg-background py-10 sm:py-12"
    >
      <div className="mx-auto max-w-[1290px] px-6">
        <div ref={containerRef} />
      </div>
    </section>
  );
}
