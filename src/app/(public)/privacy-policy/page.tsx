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
    <section className="relative mx-auto w-full max-w-4xl scroll-mt-32 overflow-x-clip px-4 py-10 sm:px-6 sm:py-12 lg:py-16">
      <div className="aurora-mesh relative overflow-hidden rounded-[2rem] px-6 py-10 shadow-luxe ring-1 ring-[#e3b341]/60 transition duration-500 hover:-translate-y-1 hover:glow-lime sm:rounded-[2.5rem] sm:px-10 sm:py-12">
        <span aria-hidden className="grain-overlay pointer-events-none absolute inset-0 opacity-40" />
        <span aria-hidden className="animate-blob pointer-events-none absolute -top-20 -right-16 h-64 w-64 bg-[#a3e635]/25 blur-3xl" />
        <span aria-hidden className="animate-blob pointer-events-none absolute -bottom-24 left-1/4 h-56 w-56 bg-[#e3b341]/25 blur-3xl [animation-delay:-6s]" />
        <div className="relative">
          <p className="micro-label flex items-center gap-3 text-[#e3b341] before:h-px before:w-8 before:bg-[#c9a227]">GreenBasket · Your data</p>
          <h1 className="font-display mt-4 scroll-mt-32 text-[2.2rem] leading-[1.05] font-semibold tracking-tight break-words text-[#faf6ee] min-[420px]:text-5xl">
            Privacy <span className="text-gradient-gold italic">Policy</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#faf6ee]/80 sm:text-base">
            Last updated: 18 December 2026. GreenBasket is a smart grocery
            marketplace connecting customers with local stores.
          </p>
        </div>
      </div>
      <div className="mt-10 space-y-5">
        {SECTIONS.map((section, i) => (
          <article key={section.title} className="card-luxe tilt-card group relative scroll-mt-32 overflow-hidden rounded-[1.75rem] p-6 shadow-card transition duration-500 hover:-translate-y-1.5 hover:rotate-[0.3deg] hover:glow-lime sm:p-7">
            <span aria-hidden className="text-gradient-gold font-display pointer-events-none absolute top-5 right-6 text-2xl font-bold italic opacity-80 transition duration-500 group-hover:scale-125 group-hover:-rotate-6">{String(i + 1).padStart(2, "0")}</span>
            <h2 className="font-display scroll-mt-32 pr-14 text-xl font-semibold break-words text-[#f2f5dc] sm:text-2xl">
              {section.title}
            </h2>
            {section.body.map((paragraph) => (
              <p key={paragraph} className="mt-2.5 text-[15px] leading-7 break-words text-[#cfe3b8] [overflow-wrap:anywhere]">
                {paragraph}
              </p>
            ))}
          </article>
        ))}
      </div>
    </section>
  );
}
