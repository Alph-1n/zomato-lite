import type { Metadata } from "next";
import { Baloo_Paaji_2, Mukta_Mahee } from "next/font/google";
import "./globals.css";

// Both faces were drawn for Gurmukhi as well as Latin, so a review written
// in Punjabi renders correctly, not just one typed in English.
const baloo = Baloo_Paaji_2({
  subsets: ["latin", "gurmukhi"],
  weight: ["500", "600", "700"],
  variable: "--font-baloo",
});

const mukta = Mukta_Mahee({
  subsets: ["latin", "gurmukhi"],
  weight: ["400", "500", "600"],
  variable: "--font-mukta",
});

export const metadata: Metadata = {
  title: "Zomato Lite",
  description: "Reviews for Ludhiana Burrito",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${baloo.variable} ${mukta.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
