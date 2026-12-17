import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | GreenBasket",
  description:
    "How GreenBasket collects, uses and protects your personal information, including Google sign-in and payments.",
};

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "Information we collect",
    body: [
      "When you create an account we collect your name, email address and profile photo URL. If you register as a store manager we also store your store details.",
      "When you place an order we collect your delivery name, phone number, address and order details so the store can fulfil and deliver your groceries.",
    ],
  },
  {
    title: "Google sign-in",
    body: [
      "If you sign in with Google, Google shares your name, email address and profile picture with GreenBasket. We use this only to create and secure your account. We never receive your Google password.",
    ],
  },
  {
    title: "Payments",
    body: [
      "Online payments are processed by Stripe. Your card details go directly to Stripe and are never stored on GreenBasket servers. We store only the transaction ID, payment status and time so you and the store can track your order. Cash on Delivery orders need no payment information.",
    ],
  },
  {
    title: "How we use your information",
    body: [
      "We use your information to operate your account, process and deliver orders, show your cart, wishlist and order history, prevent fraud, and improve the service. Our AI grocery assistant uses product catalogue data to suggest items; it does not sell or share your personal data.",
    ],
  },
  {
    title: "Cookies and sessions",
    body: [
      "GreenBasket uses secure session cookies to keep you signed in. We do not use advertising trackers.",
    ],
  },
  {
    title: "Sharing",
    body: [
      "Your delivery details are shared only with the store fulfilling your order. We do not sell personal information to third parties. Service providers we rely on include Google (sign-in), Stripe (payments), ImgBB (product images uploaded by store managers) and our hosting/database providers.",
    ],
  },
  {
    title: "Data security and retention",
    body: [
      "Passwords are hashed, API keys and database credentials stay on the server, and access to dashboards is restricted by role. Account and order data is kept while your account is active so you can view your history.",
    ],
  },
  {
    title: "Your rights",
    body: [
      "You can update your profile information from your dashboard at any time. To request correction or deletion of your data, contact us at the email below.",
    ],
  },
  {
    title: "Contact",
    body: [
      "Questions about this policy: webdevelopmentlearner27@gmail.com",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-leaf-900">Privacy Policy</h1>
      <p className="mt-2 text-sm text-stone-500">
        Last updated: 18 December 2026. GreenBasket is a smart grocery
        marketplace connecting customers with local stores.
      </p>
      <div className="mt-8 space-y-8">
        {SECTIONS.map((section) => (
          <div key={section.title}>
            <h2 className="text-xl font-semibold text-leaf-800">
              {section.title}
            </h2>
            {section.body.map((paragraph) => (
              <p key={paragraph} className="mt-2 leading-relaxed text-stone-700">
                {paragraph}
              </p>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
