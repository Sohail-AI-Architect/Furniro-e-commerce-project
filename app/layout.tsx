import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/auth-provider";
import { CartProvider } from "@/components/cart-provider";
import { ComparisonProvider } from "@/components/comparison-provider";
import { WishlistProvider } from "@/components/wishlist-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ThemeProvider } from "@/components/theme-provider";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const siteUrl = "https://furniro-e-commerce-project.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Furniro — Modern Furniture E-Commerce Store",
  description:
    "Shop modern furniture for living, dining, and bedroom spaces. Explore products, wishlist favorites, compare items, and complete a polished demo checkout flow.",
  applicationName: "Furniro",
  keywords: ["furniture store", "ecommerce", "Next.js storefront", "Furniro", "home furniture", "shopping cart"],
  openGraph: {
    title: "Furniro — Modern Furniture E-Commerce Store",
    description: "Modern furniture storefront demo with shop, cart, wishlist, comparison, and checkout flows.",
    url: siteUrl,
    siteName: "Furniro",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Furniro furniture storefront" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Furniro — Modern Furniture E-Commerce Store",
    description: "Modern furniture storefront demo built with Next.js and TypeScript.",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={poppins.variable}>
        {/* Set theme before paint to prevent flash (light default for storefront). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('theme'); if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';} document.documentElement.dataset.theme=t;}catch(e){}`,
          }}
        />
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              <ComparisonProvider>
                <WishlistProvider>
                  <SiteHeader />
                  <main>{children}</main>
                  <SiteFooter />
                </WishlistProvider>
              </ComparisonProvider>
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
