export const metadata = {
  title: "AgriMarket — Agricultural Trading Network",
  description: "Transparent produce listings, offers, escrow orders, and dispatch coordination.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "Inter, system-ui, sans-serif", background: "#f7f6f2", color: "#1c1917" }}>
        {children}
      </body>
    </html>
  );
}
