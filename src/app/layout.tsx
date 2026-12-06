import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./design-tokens.css";
import "./typography.css";
import PWARegister from "./components/PWARegister";
import InstallApp from "./components/InstallApp";
import { ThemeProvider, ThemeToggle } from "./components/ThemeProvider";

export const metadata: Metadata = {
  metadataBase: new URL("https://bikashbhattarai.com.np"),
  title: {
    default: "Bikash Bhattarai — Personal Operating System",
    template: "%s · Bikash Bhattarai",
  },
  description: "A connected digital workspace for engineering, research, projects and everyday work.",
  applicationName: "Bikash OS",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Bikash OS",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [{ url: "/icons/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icons/icon.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#090d18",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark">
      <body>
        <ThemeProvider>
          <PWARegister />
          {children}
          <InstallApp />
          <ThemeToggle />
        </ThemeProvider>
      </body>
    </html>
  );
}
