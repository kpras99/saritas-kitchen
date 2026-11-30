import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Sarita's Kitchen | Ghar ka khana", description: "Fresh vegetarian home-style tiffins delivered across Mumbai." };
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}
