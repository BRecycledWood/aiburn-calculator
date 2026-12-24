import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { StoreProvider } from "@/components/Store";

export const metadata: Metadata = {
  title: "HOWstudio Fieldwork",
  description: "Private training for turning build skills into paid AI implementation work.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <StoreProvider>
          <Nav />
          <main className="main">{children}</main>
          <footer className="footer">
            HOWstudio Fieldwork · private, single-user · your work stays in this browser unless you choose to send it for AI coaching ·{" "}
            <a href="/settings">Settings &amp; data</a> · <a href="/about">About this curriculum</a>
          </footer>
        </StoreProvider>
      </body>
    </html>
  );
}
