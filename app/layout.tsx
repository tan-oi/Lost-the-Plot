import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const onest = localFont({
  src: "./fonts/onest.woff2",
  variable: "--font-onest",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Lost the Plot",
  description: "Say what you remember of your book. Get the next scene of your film.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${onest.variable} h-full scheme-light`}>
      <body className="min-h-full bg-paper font-sans text-ink">{children}</body>
    </html>
  );
}
