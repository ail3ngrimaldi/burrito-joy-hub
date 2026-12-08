import { useState } from "react";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import ProductsSection from "@/components/ProductsSection";
import ValueProposition from "@/components/ValueProposition";
import TestimonialsSection from "@/components/TestimonialsSection";
import Footer from "@/components/Footer";
import FloatingCart from "@/components/FloatingCart";
import CartDrawer from "@/components/CartDrawer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import SmoothScroll from "@/components/home/SmoothScroll";
import Marquee from "@/components/home/Marquee";
import WhySection from "@/components/home/WhySection";
import HowItWorks from "@/components/home/HowItWorks";
import DulcineaSection from "@/components/home/DulcineaSection";
import FinalCta from "@/components/home/FinalCta";

const Index = () => {
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <>
      <SmoothScroll />
      <div className="min-h-screen bg-background">
        <Navbar />

        <main>
          <HeroSection />
          <Marquee />
          <WhySection />
          <ProductsSection />
          <HowItWorks />
          <DulcineaSection />
          <TestimonialsSection />
          <ValueProposition />
          <FinalCta />
        </main>

        <Footer />

        <FloatingWhatsApp />
        <FloatingCart onClick={() => setIsCartOpen(true)} />
        <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      </div>
    </>
  );
};

export default Index;
