import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import ProductsSection from "@/components/ProductsSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import ValueProposition from "@/components/ValueProposition";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import FloatingCart from "@/components/FloatingCart";
import SmoothScroll from "@/components/home/SmoothScroll";
import Marquee from "@/components/home/Marquee";
import PackBuilder from "@/components/home/PackBuilder";
import WhySection from "@/components/home/WhySection";
import HowItWorks from "@/components/home/HowItWorks";
import DulcineaSection from "@/components/home/DulcineaSection";
import FinalCta from "@/components/home/FinalCta";
import { useCart } from "@/contexts/CartContext";

const Index = () => {
  const { isCartOpen, closeCart } = useCart();

  return (
    <>
      <SmoothScroll />
      <div className="min-h-screen bg-background">
        <Navbar />

        <main>
          <HeroSection />
          <Marquee />
          <ProductsSection />
          <PackBuilder />
          <WhySection />
          <HowItWorks />
          <TestimonialsSection />
          <DulcineaSection />
          <ValueProposition />
          <FinalCta />
        </main>

        <Footer />

        <FloatingWhatsApp />
        <FloatingCart />
        <CartDrawer isOpen={isCartOpen} onClose={closeCart} />
      </div>
    </>
  );
};

export default Index;
