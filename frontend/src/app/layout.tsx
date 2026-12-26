import "./globals.css";

export const metadata = {
  title: "AgriMarket — Agricultural Trading Network",
  description: "Transparent produce listings, offers, escrow orders, and dispatch coordination.",
  icons: { icon: "data:," },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
