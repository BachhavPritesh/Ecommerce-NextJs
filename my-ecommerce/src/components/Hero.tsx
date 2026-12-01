import Link from "next/link";

const HeroPage = ()=>{
    return(
        <>
        
<section className="p-10 text-center" >

<h1 className="text-4xl font-bold" >Welcome to My Ecommerce Store</h1>

<p className="mt-4 text-gray-600" >
    Discover Amazing Products at Great Prices
</p>

<Link href="/products" className="mt-6 inline-block rounded bg-black px-6 py-3 text-white">

Shop Now

</Link>

</section>
        
        </>
    )
}

export default HeroPage;