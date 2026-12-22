import type { Metadata } from "next";
import { Geist, Geist_Mono, Open_Sans } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import Snow from "@/components/snow";
import { linktree, SITE_URL } from "@/util/config";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const description = "XAP3Y is a developer from the Czech Republic building web apps, APIs and Minecraft plugins with Java, Kotlin, TypeScript and Next.js.";

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: "XAP3Y - Developer from the Czech Republic",
    description,
    keywords: ["XAP3Y", "XAP3X", "Martin Hoke", "ksapeks", "xapex", "xapey", "xap3j", "Hoke Martin", "ксап3й", "ксапей"],
    // "./" resolves to the current path, so every page points at itself.
    alternates: { canonical: "./" },
    // Title and description are left out: Next.js fills them in from each page.
    openGraph: {
        type: "website",
        locale: "en_US",
        siteName: "@XAP3Y",
        url: "./",
    },
    twitter: {
        site: "@XAP3Y",
        card: "summary_large_image",
    },
    creator: "XAP3Y",
};

const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        { "@type": "WebSite", name: "XAP3Y", url: SITE_URL },
        {
            "@type": "Person",
            name: "XAP3Y",
            alternateName: "Martin Hoke",
            url: SITE_URL,
            image: `${SITE_URL}/icons/mypfp.png`,
            jobTitle: "Developer",
            sameAs: linktree.map((l) => l.link).filter((link) => link !== SITE_URL),
        },
    ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
    {/*<head>
        <script
            crossOrigin="anonymous"
            src="//unpkg.com/react-scan/dist/auto.global.js"
        />
    </head>*/}
      <body
          cz-shortcut-listen="true"
        className={`${geistSans.variable} ${geistMono.variable} h-[100vh] antialiased bg-primary text-whitesmoke scroll-smooth bg-primaryDotted bg-primaryDottedSize`}
      >
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        <Snow/>
        <Analytics/>
        <SpeedInsights/>
      </body>
    </html>
  );
}
