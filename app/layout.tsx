import type { Metadata } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://abdallah-portfolio.vercel.app"),
  title: {
    default: "Abdallah | Technical Success Manager",
    template: "%s | Abdallah",
  },
  description:
    "Technical Success Manager, product builder, and former software engineer helping organizations bridge technology, customers, and business outcomes.",
  openGraph: {
    type: "website",
    title: "Abdallah | Technical Success Manager",
    description:
      "Technical Success Manager, product builder, and former software engineer helping organizations bridge technology, customers, and business outcomes.",
    url: "https://abdallah-portfolio.vercel.app",
    siteName: "Abdallah Portfolio",
    images: [
      {
        url: "/images/headshot.jpeg",
        width: 1200,
        height: 1200,
        alt: "Abdallah professional headshot",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Abdallah | Technical Success Manager",
    description:
      "Technical Success Manager, product builder, and former software engineer helping organizations bridge technology, customers, and business outcomes.",
    images: ["/images/headshot.jpeg"],
  },
  alternates: {
    canonical: "https://abdallah-portfolio.vercel.app",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
