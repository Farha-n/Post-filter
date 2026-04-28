import "./globals.css";

export const metadata = {
  title: "Infrastructure Post Monitor",
  description: "Browse infrastructure-focused public social media posts filtered by geography."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

