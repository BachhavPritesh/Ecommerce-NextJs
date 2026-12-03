import { products } from "@/data/products";
import ProductCard from "@/components/ProductCard";
import { notFound } from "next/navigation";

type CategoryPageProps = {
    params:Promise<{
        slug:string
    }>
}

const CategoriesPage = async({params}:CategoryPageProps)=>{

const { slug } = await params;

const categoryProducts = products.filter((data)=>(
    data.category.toLowerCase().replaceAll(" ","-") === slug
));

if (categoryProducts.length === 0) {
    notFound();
}

    return(
        <>
        <div>

<h1 className="mb-6 text-3xl font-bold" >
    {slug.replaceAll("-"," ") }
</h1>

  <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {categoryProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
          />
        ))}
      </div>

        </div>
        </>
    )
}

export default CategoriesPage