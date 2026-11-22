import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import localFont from "next/font/local";
import DismissibleToaster from "@/components/shared/DismissibleToaster";
import { GoogleOAuthProvider } from "@react-oauth/google";
import "./globals.css";
import AuthPromptModal from "@/components/shared/AuthPromptModal";
import DomainEventsListener from "@/components/shared/DomainEventsListener";
import GoogleTagManager from "@/components/shared/GoogleTagManager";
import { NextIntlClientProvider } from "next-intl";
import { cookies } from "next/headers";
import CookieBanner from "@/components/ui/CookieBanner";
import GlobalSplashLoader from "@/components/shared/GlobalSplashLoader";
import { buildConsentDefaultInlineScript } from "@/lib/googleConsent";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700"],
});

const local = localFont({
  src: "./fonts/Garet-Heavy.otf",
  variable: "--font-gerat",
});

const mabry = localFont({
  src: [
    {
      path: "./fonts/MabryPro-Regular.woff",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/MabryPro-Medium.woff",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/MabryPro-Bold.woff",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-mabry",
});

export const metadata: Metadata = {
  title: "Kraftigo",
  description: "An artisian booking website",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Kraftigo",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#FF6600",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const locale = cookieStore.get("lang")?.value || "de";
  const messages =
    locale === "de"
      ? (await import("../../messages/de.json")).default
      : (await import("../../messages/en.json")).default;

  return (
    <html lang={locale}>
      <head>
        {/* Basic Consent Mode defaults only — GTM loads client-side after Accept. */}
        <script
          id="google-consent-default"
          dangerouslySetInnerHTML={{
            __html: buildConsentDefaultInlineScript(),
          }}
        />
      </head>
      <body
        className={`${poppins.variable} ${local.variable} ${mabry.variable} antialiased selection:bg-brand-orange selection:text-white`}
      >
        <GoogleTagManager />
        <NextIntlClientProvider locale={locale} messages={messages}>
          {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ? (
            <GoogleOAuthProvider
              clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}
            >
              <DismissibleToaster
                position="top-right"
                toastOptions={{
                  duration: 3500,
                  style: {
                    background: "#fff",
                    color: "#333",
                    padding: "16px",
                    borderRadius: "8px",
                  },
                  success: {
                    iconTheme: {
                      primary: "#FF6600",
                      secondary: "#fff",
                    },
                  },
                  error: {
                    iconTheme: {
                      primary: "#ef4444",
                      secondary: "#fff",
                    },
                  },
                }}
              />
              <AuthPromptModal />
              <DomainEventsListener />
              <main className="w-full min-h-screen bg-white">
                <GlobalSplashLoader>{children}</GlobalSplashLoader>
              </main>
            </GoogleOAuthProvider>
          ) : (
            <>
              <DismissibleToaster
                position="top-right"
                toastOptions={{
                  duration: 3500,
                  style: {
                    background: "#fff",
                    color: "#333",
                    padding: "16px",
                    borderRadius: "8px",
                  },
                }}
              />
              <AuthPromptModal />
              <DomainEventsListener />
              <main className="w-full min-h-screen bg-white">
                <GlobalSplashLoader>{children}</GlobalSplashLoader>
              </main>
            </>
          )}
          <CookieBanner />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
