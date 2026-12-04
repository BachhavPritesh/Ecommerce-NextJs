"use client";

import { useCartStore } from "@/store/cartStore";
import Link from "next/link";


const CartScreen = () => {

    const cart = useCartStore((state) => state.cart);


    const increaseQuantity = useCartStore(
        (state) => state.increaseQuantity
    );
    const decreaseQuantity = useCartStore(
        (state) => state.decreaseQuantity
    );

    const totalPrice = cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    const removeFromCart = useCartStore(
        (state) => (state.removeFromCart)
    )


    return (
        <>
            <div className="p-6" >
                <h1 className="mb-6 text-3xl font-bold">Shopping Cart</h1>

                {cart.length === 0 ? (
                    <p>Your Cart is Empty</p>
                ) : (
                    <div className="space-y-4">
                        {cart.map((item) => (
                            <div key={item.id}
                                className="flex items-center gap-4 rounded border p-4"
                            >
                                <img
                                    src={item.image}
                                    alt={item.name}
                                    className="h-20 w-20 object-cover"
                                />

                                <div>
                                    <h2 className="font-semibold">{item.name}</h2>

                                    <p>Price: ₹{item.price}</p>

                                    <p>Quantity: {item.quantity}</p>

                                    <div className="mt-2 flex items-center gap-3">
                                        <button
                                            onClick={() => decreaseQuantity(item.id)}
                                            className="rounded border px-3 py-1"
                                        >
                                            -
                                        </button>

                                        <span>{item.quantity}</span>

                                        <button
                                            onClick={() => increaseQuantity(item.id)}
                                            className="rounded border px-3 py-1"
                                        >
                                            +
                                        </button>

                                        <button
                                            onClick={() => removeFromCart(item.id)}
                                            className="rounded bg-red-600 px-3 py-2 text-white"
                                        >Remove</button>
                                    </div>

                                    <p>
                                        Subtotal: ₹{item.price * item.quantity}
                                    </p>


                                </div>

                            </div>
                        ))}
                    </div>
                )}

                <div className="mt-6 border-t pt-4" >
                    <h2>Total:₹{totalPrice}</h2>
                </div>

                <Link href="/checkout" className="mt-4 inline-block rounded bg-black px-6 py-3 text-white" >
                Proceed To Checkout
                </Link>


            </div>
        </>
    )
}

export default CartScreen;