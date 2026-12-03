"use client";

import { useCartStore } from "@/store/cartStore";



const CheckOutPage = () => {

    const cart = useCartStore((state) => (state.cart));

    const totalPrice = cart.reduce((total, item) => (
        total + item.price * item.quantity
    ), 0)

    return (
        <>
            <div className="mx-auto max-w-2xl p-6" >
                <h1 className="mb-6 text-3xl font-bold" >Checkout</h1>

                {cart.length === 0 ?

                    (
                        <p>Your Cart is Empty</p>
                    ) :

                    (
                        <>
                            <h2 className="mb-4 text-xl font-semibold">Delivery Information</h2>

                            <form className="space-y-4">

                                <input
                                    type="text"
                                    placeholder="Full Name"
                                    className="w-full rounded border p-3"
                                    required
                                />

                                <input
                                    type="email"
                                    placeholder="Email Address"
                                    className="w-full rounded border p-3"
                                    required
                                />

                                <input
                                    type="tel"
                                    placeholder="Phone Number"
                                    className="w-full rounded border p-3"
                                    required
                                />

                                <textarea
                                    placeholder="Delivery Address"
                                    className="w-full rounded border p-3"
                                    rows={4}
                                    required
                                />


                                <div className="w-full rounded-lg border p-5">
                                    <h2 className="mb-5 text-xl font-bold">
                                        Order Summary
                                    </h2>

                                    <div className="space-y-5">
                                        {cart.map((item) => (
                                            <div
                                                key={item.id}
                                                className="flex w-full items-center gap-4"
                                            >
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="h-20 w-20 shrink-0 rounded-lg object-cover"
                                                />

                                                <div className="min-w-0 flex-1">
                                                    <p className="font-semibold">{item.name}</p>
                                                    <p className="text-sm text-gray-500">
                                                        Quantity: {item.quantity}
                                                    </p>
                                                </div>

                                                <p className="shrink-0 text-right font-semibold">
                                                    ₹{item.price * item.quantity}
                                                </p>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-5 border-t pt-4">
                                        <div className="flex justify-between">
                                            <h3 className="text-xl font-bold">Total</h3>
                                            <p className="text-xl font-bold">₹{totalPrice}</p>
                                        </div>
                                    </div>
                                </div>


                                <button
                                    type="submit"
                                    className="w-full rounded bg-black p-3 text-white"
                                >
                                    Place Order
                                </button>

                            </form>
                        </>
                    )

                }
            </div>
        </>
    )
}

export default CheckOutPage;