import { products } from "@/data/products";
import { notFound } from "next/navigation";

type ProductDetailProps = {
    params:Promise<{
        id:string
    }>
}

export default async function ProductDetailsPage({params}:ProductDetailProps){

const {id} = await params;

const product = products.find((item)=>(item.id===Number(id)));

if(!product){
    notFound();
}

return(
    <>
    <div className="p-6">
         
         <img src={product.image} alt={product.name} className="h-64 w-64 object-cover" />

         <h1 className="mt-4 text-3xl font-bold" >{product.name}</h1>

         <p className="mt-3" >{product.description}</p>

         <p className="mt-3 text-xl font-bold" >₹{product.price}</p>

    </div>
    </>
)
}

