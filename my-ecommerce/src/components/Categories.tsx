
const categories = [
    "Electronics",
    "Fashion",
    "Home & Kitchen",
    "Accessories",
];

const Categories = () => {
    return (
        <>

            <section className="p-6">

                <h2 className="mb-4 text-2xl font-bold" >Shop By Category</h2>

                <div className="grid grid-cols-2 gap-2 md:grid-cols-4" >
                    {categories.map((data) => (
                        <div 
                        className="rounded border p-6 text-center"
                        key={data}>{data}</div>
                    ))}
                </div>

            </section>

        </>
    )
}

export default Categories