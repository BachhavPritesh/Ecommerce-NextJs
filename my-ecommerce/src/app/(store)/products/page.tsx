import ProductCard from "@/components/ProductCard";
import { products } from "@/data/products";


const ProductsScreen = ()=>{
    return(
        <>
        <div className="p-6">
            <h1 className="mb-6 text-3xl font-bold">All-Products</h1>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                {products.map((data)=>(
                    <ProductCard key={data.id} product={data} />
                ))}
            </div>
        </div>
        </>
    )
}

export default ProductsScreen;