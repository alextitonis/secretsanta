import { Press_Start_2P } from "next/font/google";
import "./globals.css";

const pixel = Press_Start_2P({ weight: "400", subsets: ["greek", "latin"], display: "swap" });

export const metadata = {
  title: "Μυστικός Άγιος Βασίλης 🎅",
  description: "Κλήρωση δώρων",
};

export default function RootLayout({ children }) {
  return (
    <html lang="el">
      <body className={pixel.className}>{children}</body>
    </html>
  );
}
