import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { buttonStyles } from "@/components/button";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "Recipe Maker",
    description: "Let's make some recipes.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
        >
            <body className="min-h-full flex flex-col print:block print:bg-white">
                <header className="border-b border-zinc-200 bg-white print:hidden">
                    <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
                        <Link href="/" className="text-base font-semibold tracking-tight text-zinc-900">
                            Recipe Maker
                        </Link>
                        <Link href="/recipes/create" className={buttonStyles.primary}>
                            + New recipe
                        </Link>
                    </div>
                </header>
                <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 print:max-w-none print:p-0">
                    {children}
                </main>
            </body>
        </html>
    );
}
