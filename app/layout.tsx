import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Inter, Roboto } from "next/font/google";
import { Footer } from "./components/layout/footer";
import { Navbar } from "./components/layout/navbar";

const futura = localFont({
  src: [
    {
      path: '../public/fonts/futura/FuturaBold.ttf',
      weight: "700",
      style: "normal",
    },
  ],
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "700"],
});

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "The Stadium Insiders | Ultimate Calendar",
  description: "The world's most comprehensive sports calendar.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} ${futura.className} ${roboto.className} antialiased`}
      >
        <Navbar />
        <div>{children}</div>
        <Footer />
      </body>
    </html>
  );
}
