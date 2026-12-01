
const products = [
    {
        id: 1,
        name: "Wireless Headphones",
        price: 1999,
        description: "High-quality wireless sound",
        image:
            "https://imgs.search.brave.com/g4QqxwQkowkHpAjnbNICKjPFnliAnIYJOOOzjFVoG5Q/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly93d3cu/dW5ib3hpZnkuaW4v/Y2RuL3Nob3AvZmls/ZXMvMV8zM2I4OTIz/My1mZWU3LTRlZmQt/OGVlNy1kNjdjZjY5/YjQ5MjIuanBnP2hl/aWdodD02NDUmcGFk/X2NvbG9yPWZmZiZ2/PTE3ODUyMzMwODQm/d2lkdGg9NjQ1",
    },
    {
        id: 2,
        name: "Smart Watch",
        price: 2999,
        description: "Track your daily activities",
        image:
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500",
    },
    {
        id: 3,
        name: "Running Shoes",
        price: 2499,
        description: "Comfortable everyday shoes",
        image:
            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500",
    },
    {
        id: 4,
        name: "Backpack",
        price: 1499,
        description: "Perfect for travel and work",
        image:
            "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500",
    },
];

const FeaturedProducts = () => {
    return (
        <>

            <section className="p-6">
                <h2 className="mb-6 text-2xl font-bold">Featured Products</h2>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-4" >
                    {products.map((data) => (
                        <div key={data.id} className="rounded border p-4">


                            <img src={data.image} alt={data.name} className="h-48 w-full object-cover" />
                            <h3 className="mt-3 text-lg font-semibold" >{data.name}</h3>
                            <p className="mt-2 text-gray-600" >{data.description}</p>
                            <p className="mt-2 font-bold">₹{data.price}</p>

                        </div>
                    ))}
                </div>
            </section>

        </>
    )
}

export default FeaturedProducts;