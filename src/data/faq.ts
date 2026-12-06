export type FaqTopic = "all" | "orders" | "shipping" | "products" | "account";

export type FaqItem = {
  id: string;
  topic: Exclude<FaqTopic, "all">;
  question: string;
  answer: string;
};

export type FaqCategory = {
  id: string;
  title: string;
  topic: Exclude<FaqTopic, "all">;
  items: FaqItem[];
};

export const faqTopics: { value: FaqTopic; label: string }[] = [
  { value: "all", label: "All" },
  { value: "orders", label: "Orders" },
  { value: "shipping", label: "Shipping & returns" },
  { value: "products", label: "Products" },
  { value: "account", label: "Account" },
];

export const faqIntro = {
  title: "FAQs",
  body: "Find clear answers about visits, services, and support. For anything not covered here, write to us — we do not provide medical advice through support channels.",
};

export const faqCategories: FaqCategory[] = [
  {
    id: "orders",
    title: "Orders & payments",
    topic: "orders",
    items: [
      {
        id: "o1",
        topic: "orders",
        question: "How do I place an order?",
        answer:
          "Browse the shop, choose a product and pack size, add it to your cart, then continue to checkout. Final totals and payment confirmation are handled securely once Razorpay is connected.",
      },
    ],
  },
];
