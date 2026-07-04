import "./globals.css";

export const metadata = {
  title: "mygadget.jkt",
  description: "Web app toko iPhone mygadget.jkt"
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
