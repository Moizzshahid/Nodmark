import "./globals.css";

export const metadata = { title: "Nodmark", description: "Get your client to agree in writing.", robots: { index: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (<html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: `try{document.documentElement.dataset.theme=localStorage.getItem("theme")||"light"}catch(e){}` }} /><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;600;700&family=Caveat:wght@600&display=swap" /></head><body><header><a href="/">nodmark<i>.</i></a></header><main>{children}</main></body></html>);
}
