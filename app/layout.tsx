import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "MyStore — Premium Online Shopping",
  description:
    "Discover amazing products at unbeatable prices. Shop electronics, fashion, home goods, and more with free shipping on orders above ₹500.",
  keywords: ["ecommerce", "online shopping", "buy online", "best deals"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background font-sans antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "hsl(var(--card))",
              color: "hsl(var(--card-foreground))",
              border: "1px solid hsl(var(--border))",
            },
          }}
          richColors
          closeButton
        />
      </body>
    </html>
  );
}
