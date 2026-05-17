import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";

export const metadata: Metadata = {
  title: {
    default: "CET Predictor — MHT-CET College Predictor 2024",
    template: "%s | CET Predictor",
  },
  description:
    "Predict your MHT-CET engineering college based on percentile and category. View cutoffs 2022, 2023, 2024 for all Maharashtra engineering colleges. Free, instant results.",
  keywords: [
    "MHT CET college predictor",
    "MHT CET cutoff 2024",
    "engineering college Maharashtra",
    "MHT CET percentile predictor",
    "CAP round cutoff",
    "Maharashtra engineering admission",
  ],
  authors: [{ name: "CET Predictor" }],
  creator: "CET Predictor",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://cetpredictor.in",
    siteName: "CET Predictor",
    title: "CET Predictor — MHT-CET College Predictor 2024",
    description:
      "Free MHT-CET college predictor. Enter your percentile and category to get personalized college recommendations with cutoff data.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "CET Predictor",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CET Predictor — MHT-CET College Predictor 2024",
    description:
      "Free MHT-CET college predictor with 2024 cutoffs for Maharashtra engineering colleges.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const theme = localStorage.getItem('theme');
                if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark');
                }
              } catch(e) {}
            `,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 pt-16">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
