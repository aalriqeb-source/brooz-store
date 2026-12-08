import Link from "next/link";
import { ArrowUpLeft, Instagram, Mail, MapPin, Phone } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export function SiteFooter() {
  return (
    <footer className="mt-20 overflow-hidden bg-[#06363b] text-white/80">
      <div className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col items-start justify-between gap-6 rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="text-sm font-bold text-accent">Brooz Experience</p>
            <h2 className="mt-1 text-2xl font-black text-white">تسوّق بستايل عالمي، بلمسة قريبة منك.</h2>
          </div>
          <Link href="/products" className="btn-accent">
            اكتشف المنتجات <ArrowUpLeft className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-10 pb-12 md:grid-cols-4">
        <div>
          <BrandLogo tone="light" size="md" />
          <p className="mt-5 max-w-xs text-sm leading-7">
            وجهتك العصرية للملابس والإكسسوارات ومستلزمات المنزل. نختار لك القطع التي تجمع الجودة، الأناقة، والتجربة السلسة.
          </p>
        </div>
        <div>
          <h3 className="mb-4 text-sm font-black text-white">تسوّق</h3>
          <ul className="space-y-3 text-sm">
            <li><Link href="/products" className="hover:text-accent">كل المنتجات</Link></li>
            <li><Link href="/products?category=men" className="hover:text-accent">ملابس رجالية</Link></li>
            <li><Link href="/products?category=women" className="hover:text-accent">ملابس نسائية</Link></li>
            <li><Link href="/products?category=accessories" className="hover:text-accent">إكسسوارات</Link></li>
            <li><Link href="/products?category=home" className="hover:text-accent">مستلزمات المنزل</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-sm font-black text-white">حسابي</h3>
          <ul className="space-y-3 text-sm">
            <li><Link href="/login" className="hover:text-accent">تسجيل الدخول</Link></li>
            <li><Link href="/register" className="hover:text-accent">إنشاء حساب</Link></li>
            <li><Link href="/orders" className="hover:text-accent">طلباتي</Link></li>
            <li><Link href="/wishlist" className="hover:text-accent">قائمة المفضلة</Link></li>
            <li><Link href="/cart" className="hover:text-accent">سلة التسوق</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-sm font-black text-white">تواصل معنا</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-accent" /> فلسطين</li>
            <li className="flex items-center gap-2" dir="ltr"><Phone className="h-4 w-4 text-accent" /> +970 500 000 000</li>
            <li className="flex items-center gap-2" dir="ltr"><Mail className="h-4 w-4 text-accent" /> hello@brooz.store</li>
            <li className="flex items-center gap-2"><Instagram className="h-4 w-4 text-accent" /> @brooz.store</li>
          </ul>
        </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          © {new Date().getFullYear()} Brooz. جميع الحقوق محفوظة.
        </div>
      </div>
    </footer>
  );
}
