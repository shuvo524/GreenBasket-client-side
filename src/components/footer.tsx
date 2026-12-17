import Link from "next/link";
import { CreditCard, Mail, MapPin, Phone, ShieldCheck, Sprout, Truck } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto bg-leaf-900 text-leaf-50">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-leaf-200">
              <Sprout className="h-5.5 w-5.5" />
            </span>
            <span className="font-display text-xl font-bold">
              Green<span className="text-leaf-300">Basket</span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-leaf-100/80">
            Fresh groceries from trusted local stores, delivered to your door.
            Order in minutes, pay by cash or card, and track every step.
          </p>
          <div className="mt-5 flex gap-3 text-leaf-200">
            <Truck className="h-5 w-5" />
            <ShieldCheck className="h-5 w-5" />
            <CreditCard className="h-5 w-5" />
          </div>
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold">Shop</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-leaf-100/80">
            <li><Link href="/shop" className="hover:text-white">All products</Link></li>
            <li><Link href="/shop?offers=true" className="hover:text-white">Special offers</Link></li>
            <li><Link href="/shop?category=Vegetables" className="hover:text-white">Vegetables</Link></li>
            <li><Link href="/shop?category=Fruits" className="hover:text-white">Fruits</Link></li>
            <li><Link href="/shop?category=Dairy%20%26%20Eggs" className="hover:text-white">Dairy &amp; Eggs</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold">Your account</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-leaf-100/80">
            <li><Link href="/login" className="hover:text-white">Login</Link></li>
            <li><Link href="/register" className="hover:text-white">Register</Link></li>
            <li><Link href="/dashboard/customer/my-cart" className="hover:text-white">My cart</Link></li>
            <li><Link href="/dashboard/customer/my-orders" className="hover:text-white">My orders</Link></li>
            <li><Link href="/dashboard/customer/wishlist" className="hover:text-white">Wishlist</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold">Get in touch</h3>
          <ul className="mt-4 space-y-3 text-sm text-leaf-100/80">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-leaf-300" />
              GreenBasket Marketplace, Dhaka, Bangladesh
            </li>
            <li className="flex gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-leaf-300" />
              +880 1700-000000 (8am – 10pm)
            </li>
            <li className="flex gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-leaf-300" />
              support@greenbasket.example
            </li>
          </ul>
          <p className="mt-5 rounded-2xl bg-white/5 px-4 py-3 text-xs leading-relaxed text-leaf-100/70">
            Free delivery on orders of ৳1,000 or more. Cash on Delivery and
            secure card payment available.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-leaf-100/60 sm:px-6">
          <p>© {new Date().getFullYear()} GreenBasket. Fresh food, fair prices, fast delivery.</p>
          <p>Smart Grocery Marketplace &amp; Delivery System</p>
        </div>
      </div>
    </footer>
  );
}
