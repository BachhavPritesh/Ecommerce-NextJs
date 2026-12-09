import Link from "next/link";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/auth";

type OrderItem = {
  productId: number;
  image: string;
  name: string;
  price: number;
  quantity: number;
};

type OrderDocument = {
  _id: { toString(): string };
  createdAt: Date;
  status: string;
  totalPrice: number;
  items: OrderItem[];
};

export default async function OrdersPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return <p className="p-6">Please log in to view your orders.</p>;
  }

  await connectDB();

  const orders = (await Order.find({
    userId: session.user.email.toLowerCase(),
  })
    .sort({ createdAt: -1 })
    .lean()) as unknown as OrderDocument[];

  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="mb-6 text-3xl font-bold">My Orders</h1>

      {orders.length === 0 ? (
        <div className="rounded-lg border p-8 text-center">
          <p className="mb-4 text-lg text-gray-600">
            You haven&apos;t placed any orders yet.
          </p>
          <Link
            href="/products"
            className="inline-block rounded bg-black px-6 py-3 text-white transition hover:bg-gray-800"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const orderId = order._id.toString();

            return (
              <div key={orderId} className="rounded-lg border p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-bold">
                      <Link
                        href={`/orders/${orderId}`}
                        className="hover:underline"
                      >
                        Order #{orderId}
                      </Link>
                    </h2>
                    <p className="text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="h-fit rounded bg-yellow-100 px-3 py-1 text-sm font-medium text-yellow-800">
                      {order.status}
                    </span>
                    <Link
                      href={`/orders/${orderId}`}
                      className="rounded border px-3 py-1 text-sm font-medium transition hover:bg-gray-100"
                    >
                      View Details
                    </Link>
                  </div>
                </div>

                <div className="space-y-4">
                  {order.items.map((item, index) => (
                    <div
                      key={`${item.productId}-${index}`}
                      className="flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-16 w-16 rounded object-cover"
                        />

                        <div>
                          <h3 className="font-semibold">{item.name}</h3>
                          <p className="text-sm text-gray-600">
                            ₹{item.price} × {item.quantity}
                          </p>
                        </div>
                      </div>

                      <p className="font-semibold">
                        ₹{item.price * item.quantity}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 border-t pt-4 text-right">
                  <p className="text-lg font-bold">Total: ₹{order.totalPrice}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
