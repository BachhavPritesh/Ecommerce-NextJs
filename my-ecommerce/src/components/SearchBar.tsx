// "use client";

// import { products } from "@/data/products"
// import ProductCard from "./ProductCard"
// import { useState } from "react"


// const SearchBar = ()=>{

// const [search,setSearch] = useState("");

// const filteredProducts = products.filter((data)=>(
//     data.name.toLowerCase().includes(search.toLowerCase())
// ));

//     return(
//         <>

//         <div className="p-6">

//            <input 
           
//                type="text"
//                value={search}
//                placeholder="Search..."
//                onChange={(e)=>{setSearch(e.target.value)}}
//                className="mb-6 w-full rounded border p-3"
//            />

//            {
//             search && (
//                 <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
//                     {filteredProducts.length>0?
//                     (filteredProducts.map((data)=>(
//                         <ProductCard key={data.id} product={data} />
//                     ))):
//                     (
//                         <p>No products Found</p>
//                     )
                    

                    
//                     }
//                 </div>
//             )
//            }

//         </div>
        
//         </>
//     )
// }

// export default SearchBar;


"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/data/products";
import ProductCard from "./ProductCard";

const SearchBar = () => {
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const fetchProducts = async () => {
      const response = await fetch("/api/products");
      const data = await response.json();

      setProducts(data);
    };

    fetchProducts();
  }, []);

  const filteredProducts = products.filter((data) =>
    data.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6">
      <input
        type="text"
        value={search}
        placeholder="Search..."
        onChange={(e) => setSearch(e.target.value)}
        className="mb-6 w-full rounded border p-3"
      />

      {search && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((data) => (
              <ProductCard key={data.id} product={data} />
            ))
          ) : (
            <p>No products Found</p>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
