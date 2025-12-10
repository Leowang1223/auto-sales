import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sales Agent System",
  description: "AI-powered sales agent management system",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
