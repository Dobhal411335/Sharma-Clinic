import type {
  MarqueeBannerFormValues,
  MarqueeBannerPayload,
} from "@/types/marquee-banner";

export type MarqueeBannerFormErrors = Partial<
  Record<"name" | "url" | "order", string>
>;

function isValidUrlOrPath(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed === "#" || trimmed.startsWith("/") || trimmed.startsWith("#")) {
    return true;
  }
  try {
    new URL(trimmed);
    return true;
  } catch {
    return false;
  }
}

export function validateMarqueeBannerForm(values: MarqueeBannerFormValues): {
  valid: boolean;
  errors: MarqueeBannerFormErrors;
} {
  const errors: MarqueeBannerFormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Name is required";
  }

  if (values.url.trim() && !isValidUrlOrPath(values.url)) {
    errors.url = "Enter a valid path (e.g. /services) or full URL";
  }

  if (values.order.trim() !== "") {
    const parsedOrder = Number(values.order);
    if (!Number.isInteger(parsedOrder) || parsedOrder < 0) {
      errors.order = "Order must be a non-negative whole number";
    }
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function toMarqueeBannerPayload(
  values: MarqueeBannerFormValues,
): MarqueeBannerPayload {
  const parsedOrder = Number(values.order);
  return {
    name: values.name.trim(),
    url: values.url.trim(),
    active: values.active,
    order:
      values.order.trim() !== "" && Number.isFinite(parsedOrder) ? parsedOrder : 0,
  };
}
