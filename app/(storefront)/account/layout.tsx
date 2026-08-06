"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Package, MapPin, Heart, User, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const accountNav = [
  { title: "My Orders", href: "/account/orders", icon: Package },
  { title: "Saved Addresses", href: "/account/addresses", icon: MapPin },
  { title: "Wishlist", href: "/account/wishlist", icon: Heart },
  { title: "Profile", href: "/account/profile", icon: User },
];

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Don't show sidebar on login page
  if (pathname === "/account/login") {
    return <>{children}</>;
  }

  return (
    <div className="container mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">My Account</h1>
        <p className="text-muted-foreground text-xs sm:text-sm">Manage your orders, addresses, and profile</p>
      </div>

      {/* Mobile Horizontal Navigation */}
      <div className="lg:hidden flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        {accountNav.map((link) => {
          const isActive = pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-medium whitespace-nowrap border transition-all shrink-0",
                isActive
                  ? "bg-primary text-primary-foreground border-primary font-bold shadow-sm"
                  : "bg-card text-muted-foreground hover:text-foreground hover:bg-muted border-border"
              )}
            >
              <link.icon className="h-3.5 w-3.5" />
              {link.title}
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 sm:gap-8">
        {/* Desktop Navigation Sidebar */}
        <aside className="hidden lg:block lg:col-span-1">
          <Card>
            <CardContent className="p-3">
              <nav className="space-y-1">
                {accountNav.map((link) => {
                  const isActive = pathname.startsWith(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                        isActive
                          ? "bg-primary text-primary-foreground font-bold"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      )}
                    >
                      <link.icon className="h-4 w-4" />
                      {link.title}
                      {isActive && <ChevronRight className="ml-auto h-4 w-4" />}
                    </Link>
                  );
                })}
              </nav>
            </CardContent>
          </Card>
        </aside>

        {/* Main Content Area */}
        <main className="lg:col-span-3">{children}</main>
      </div>
    </div>
  );
}
