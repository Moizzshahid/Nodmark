import "./globals.css";

export const metadata = { title: "Nodmark", description: "Get your client to agree in writing.", robots: { index: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body><header><a href="/">nodmark<i>.</i></a></header><main>{children}</main></body></html>);
}
