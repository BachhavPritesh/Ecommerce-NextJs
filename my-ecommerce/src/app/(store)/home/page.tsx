import Categories from "@/components/Categories";
import FeaturedProducts from "@/components/FeaturedProducts";
import HeroPage from "@/components/Hero";
import SearchBar from "@/components/SearchBar";


export default function Home() {
  return (
    <>
    <HeroPage />
    <SearchBar />
    <Categories />
    <FeaturedProducts />
    </>
  );
}
