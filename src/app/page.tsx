import { Brasil } from "@/components/brasil";
import { Explorer } from "@/components/explorer";
import { Footer } from "@/components/footer";
import { Globo } from "@/components/globo";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { Thesis } from "@/components/thesis";

export default function Home() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <Hero />
        <Thesis />
        <Globo />
        <Explorer />
        <Brasil />
      </main>
      <Footer />
    </>
  );
}
