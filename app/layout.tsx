import type { Metadata } from "next";
import "./globals.css";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { CartProvider } from "@/lib/cart-context";
import { AuthProvider } from "@/lib/auth-context";

export const metadata: Metadata = {
  title: "FFSET Store | Autos, Fashion & Gadgets in Akure",
  description:
    "Shop curated autos, fashion, gadgets, and more from FFSET in Akure.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <div className="site-background" />
        <AuthProvider><CartProvider><div className="flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </div></CartProvider></AuthProvider>
      </body>
    </html>
  );
}
