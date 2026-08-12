import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Hero } from "@/sections/Hero";
import { Problem } from "@/sections/Problem";
import { Method } from "@/sections/Method";
import { Solutions } from "@/sections/Solutions";
import { Cases } from "@/sections/Cases";
import { Products } from "@/sections/Products";
import { Posts } from "@/sections/Posts";
import { CTA } from "@/sections/CTA";

export default function App() {
  return (
    <>
      <a
        href="#metodo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:font-semibold focus:text-[#0b140b]"
      >
        Pular para o conteúdo
      </a>
      <Header />
      <main>
        <Hero />
        <Problem />
        <Method />
        <Solutions />
        <Cases />
        <Products />
        <Posts />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
