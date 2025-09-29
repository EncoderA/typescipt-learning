import HeroSection from "@/components/main/HeroSection";
import Products from "@/components/main/Products";

export default function Home() {
  return (
    <div className="flex flex-col w-full p-2">
      <HeroSection />
      <Products />
    </div>
  );
}
