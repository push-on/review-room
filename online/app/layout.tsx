import "./globals.css";
export const metadata = {
  title: "Review Room",
  description:
    "Private video review, timecoded notes and non-destructive cuts.",
  icons: { icon: "/favicon.svg" },
};
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
