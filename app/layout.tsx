import type { Metadata, Viewport } from "next";
import Rail from "@/components/Rail";
import RegisterSW from "@/components/RegisterSW";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Candor · an honest coach for founders", template: "%s · Candor" },
  description:
    "An AI coach for founders that remembers commitments, refuses to flatter, and is measured. Bring your own Gemini key.",
  applicationName: "Candor",
  appleWebApp: { capable: true, title: "Candor", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#1c2a22", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="shell">
          <Rail />
          <div className="work">{children}</div>
        </div>
        <RegisterSW />
      </body>
    </html>
  );
}
