export interface NewsletterSubscribeResult {
  success: boolean;
  message: string;
  data?: {
    id: string;
    email: string;
    alreadySubscribed?: boolean;
  };
}

type NewsletterTokenResult = {
  success: boolean;
  message: string;
  data?: { email: string };
};

type ApiResponseEnvelope<T> = {
  success?: boolean;
  data?: T;
  message?: string;
  error?: { message?: string } | string;
};

async function requestLocalNewsletterApi<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: {
        Accept: "application/json",
        ...(init?.body != null ? { "Content-Type": "application/json" } : {}),
        ...init?.headers,
      },
    });
  } catch {
    throw new Error("Network error. Please check your connection and try again.");
  }

  let payload: ApiResponseEnvelope<T> | null = null;
  try {
    payload = (await response.json()) as ApiResponseEnvelope<T>;
  } catch {
    payload = null;
  }

  if (!response.ok || payload?.success === false) {
    const errorMsg =
      (typeof payload?.error === "object" && payload.error?.message) ||
      (typeof payload?.error === "string" && payload.error) ||
      payload?.message ||
      "Request failed. Please try again.";
    throw new Error(errorMsg);
  }

  return (payload?.data ?? payload) as T;
}

export async function subscribeNewsletter(
  email: string,
  siteCode = "IN",
): Promise<NewsletterSubscribeResult> {
  const data = await requestLocalNewsletterApi<{
    id: string;
    email: string;
    alreadySubscribed?: boolean;
  }>("/api/public/newsletter/subscribe", {
    method: "POST",
    body: JSON.stringify({ email, siteCode }),
  });

  return {
    success: true,
    message: data.alreadySubscribed
      ? "You are already subscribed!"
      : "Thank you for subscribing!",
    data,
  };
}

export async function unsubscribeNewsletter(
  token: string,
): Promise<NewsletterTokenResult> {
  const query = `?token=${encodeURIComponent(token)}`;
  const data = await requestLocalNewsletterApi<{ email: string }>(
    `/api/public/newsletter/unsubscribe${query}`,
    {
      method: "POST",
      body: JSON.stringify({ token }),
    },
  );

  return {
    success: true,
    message: "You have been unsubscribed.",
    data,
  };
}
