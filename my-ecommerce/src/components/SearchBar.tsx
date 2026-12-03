"use client";

import { products } from "@/data/products"
import ProductCard from "./ProductCard"
import { useState } from "react"


const SearchBar = ()=>{

const [search,setSearch] = useState("");

const filteredProducts = products.filter((data)=>(
    data.name.toLowerCase().includes(search.toLowerCase())
));

    return(
        <>

        <div className="p-6">

           <input 
           
               type="text"
               value={search}
               placeholder="Search..."
               onChange={(e)=>{setSearch(e.target.value)}}
               className="mb-6 w-full rounded border p-3"
           />

           {
            search && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                    {filteredProducts.length>0?
                    (filteredProducts.map((data)=>(
                        <ProductCard key={data.id} product={data} />
                    ))):
                    (
                        <p>No products Found</p>
                    )
                    

                    
                    }
                </div>
            )
           }

        </div>
        
        </>
    )
}

export default SearchBar;