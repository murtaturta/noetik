import "./brand.css";

import "@fontsource/anton/latin-400.css";
import "@fontsource/anton/latin-ext-400.css";
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/barlow-condensed/latin-ext-600.css";
import "@fontsource-variable/dm-sans";
import "./globals.css";
import "./pages.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "NOETIK — Alternative Music & Culture",
  robots: { index: false },
};
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
