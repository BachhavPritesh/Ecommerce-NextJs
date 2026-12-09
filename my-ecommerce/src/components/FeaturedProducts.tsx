// import ProductCard from "@/components/ProductCard";
// import { products } from "@/data/products";



// const FeaturedProducts = () => {
//     return (
//         <>

//             <section className="p-6">
//                 <h2 className="mb-6 text-2xl font-bold">Featured Products</h2>

//                 <div className="grid grid-cols-1 gap-4 md:grid-cols-4" >
              
//             {
//                 products.map((data)=>(
//                     <ProductCard key={data.id} product={data} />
//                 ))
//             }

//                 </div>
//             </section>

//         </>
//     )
// }

// export default FeaturedProducts;


import ProductCard from "@/components/ProductCard";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

const FeaturedProducts = async () => {
  await connectDB();

  const products = await Product.find({ isActive: { $ne: false } }).limit(4).lean();

  return (
    <section className="p-6">
      <h2 className="mb-6 text-2xl font-bold">Featured Products</h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {products.map((data) => (
          <ProductCard
            key={data.id}
            product={{
              id: data.id,
              name: data.name,
              price: data.price,
              description: data.description,
              image: data.image,
              category: data.category,
            }}
          />
        ))}
      </div>
    </section>
  );
};

export default FeaturedProducts;