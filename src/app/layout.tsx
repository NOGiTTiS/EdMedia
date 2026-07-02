import type { Metadata } from "next";
import "./globals.css";
import Navigation from "@/components/Navigation";

export const metadata: Metadata = {
  title: "ระบบสารสนเทศคลังสื่อ เทคโนโลยี และแหล่งเรียนรู้ | มาตรฐาน 3.2.4",
  description: "ระบบบริหารจัดการคลังสื่อการสอน เทคโนโลยีสารสนเทศ และรายงานการใช้งานสื่อการสอน โรงเรียนเตรียมอุดมศึกษาภาคเหนือ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className="h-full">
      <body className="min-h-screen flex flex-col bg-background text-foreground">
        <Navigation />
        <main className="flex-1 lg:pl-64 pt-16 min-h-[calc(100vh-4rem)]">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-in">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}
