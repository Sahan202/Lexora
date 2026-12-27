import type { Metadata } from "next";
import "./globals.css";
import "./theme.css";
import "./glass.css";

export const metadata: Metadata = {
  title: "Lexora — See. Read. Understand.",
  applicationName: "Lexora",
  description: "Recognize everyday objects, scan text, and understand words in English, Sinhala, and Tamil with Lexora.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
