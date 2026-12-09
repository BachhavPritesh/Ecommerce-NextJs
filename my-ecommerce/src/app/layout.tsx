import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "My Ecommerce Store",
  description: "Shop your favorite products online",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
