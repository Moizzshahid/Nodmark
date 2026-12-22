import "./globals.css";

export const metadata = { title: "Nodmark", description: "Get your client to agree in writing.", robots: { index: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&family=Caveat:wght@600&family=Instrument+Sans:wght@400;500;600&display=swap" /></head><body><header><a href="/">nodmark<i>.</i></a></header><main>{children}</main></body></html>);
}
