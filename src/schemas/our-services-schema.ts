import type { OurServiceFormValues, OurServicePayload } from "@/types/our-services";

export type OurServiceFormErrors = Partial<
  Record<"title" | "description" | "buttonUrl" | "imageUrl" | "order", string>
>;

function isValidUrlOrPath(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return false;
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

export function validateOurServiceForm(values: OurServiceFormValues): {
  valid: boolean;
  errors: OurServiceFormErrors;
} {
  const errors: OurServiceFormErrors = {};

  if (!values.imageUrl.trim()) {
    errors.imageUrl = "Please upload a service image";
  }
  if (!values.title.trim()) {
    errors.title = "Title is required";
  }
  if (!values.description.trim()) {
    errors.description = "Sub description is required";
  }
  if (!values.buttonUrl.trim()) {
    errors.buttonUrl = "Button URL is required";
  } else if (!isValidUrlOrPath(values.buttonUrl)) {
    errors.buttonUrl = "Enter a valid path (e.g. /services) or full URL";
  }

  if (values.order.trim() !== "") {
    const parsedOrder = Number(values.order);
    if (!Number.isInteger(parsedOrder) || parsedOrder < 0) {
      errors.order = "Order must be a non-negative whole number";
    }
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function toOurServicePayload(values: OurServiceFormValues): OurServicePayload {
  const parsedOrder = Number(values.order);
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    buttonUrl: values.buttonUrl.trim(),
    imageUrl: values.imageUrl.trim(),
    imagePublicId: values.imagePublicId.trim(),
    active: values.active,
    order: values.order.trim() !== "" && Number.isFinite(parsedOrder) ? parsedOrder : 0,
  };
}
