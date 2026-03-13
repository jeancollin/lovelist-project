import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lovelist Project",
  description:
    "Rassemblons les mélodies qui résonnent avec nos coeurs, créant un mélange harmonieux.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Editorial+New:ital,wght@0,100;0,300;0,400;1,100;1,300;1,400&family=Permanent+Marker&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
