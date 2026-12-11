import type { Metadata } from "next";
import { Toaster } from "sonner";
import { AuthProvider } from "@/features/auth/hooks/useActiveUser";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ajaia Docs — Collaborative Document Editor",
  description:
    "Feature-driven collaborative document editor powered by Next.js, TipTap, Express, Neon Postgres, and Neon Object Storage.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased min-h-screen bg-slate-50 text-slate-900">
        <AuthProvider>
          {children}
          <Toaster position="bottom-right" richColors closeButton />
        </AuthProvider>
      </body>
    </html>
  );
}
