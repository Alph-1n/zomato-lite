import type { Metadata } from "next";
import { Figtree, Mukta_Mahee } from "next/font/google";
import { Header } from "@/app/components/header";
import { Footer } from "@/app/components/footer";
import "./globals.css";

// Figtree carries the Latin type; Mukta Mahee is its fallback so a review
// written in Gurmukhi script still renders correctly, not as tofu boxes.
const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-figtree",
});

const mukta = Mukta_Mahee({
  subsets: ["latin", "gurmukhi"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mukta",
});

export const metadata: Metadata = {
  title: "Zomato Lite",
  description: "Restaurants in Ludhiana - photos, menus and real reviews.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${figtree.variable} ${mukta.variable} antialiased`}>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
