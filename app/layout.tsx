import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jarvis-like Voice Agent",
  description: "Personal voice AI agent for tasks and catalog filling",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="app-header">
          <h1>Jarvis Assistant</h1>
        </header>
        <main className="container">{children}</main>
        <footer className="footer">Built for Amazon, Flipkart, Meesho, Myntra workflows</footer>
      </body>
    </html>
  );
}
