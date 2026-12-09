import Link from "next/link";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/auth";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import RequestReturnButton from "@/components/RequestReturnButton";

type OrderDetailsProps = {
  params: Promise<{
    id: string;
  }>;
};

type OrderItem = {
  productId: number;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

type OrderDetail = {
  _id: { toString(): string };
  customerName: string;
  email: string;
  phone: string;
  address: string;
  items: OrderItem[];
  totalPrice: number;
  status: string;
  createdAt: Date;
};

export default async function OrderDetailsPage({ params }: OrderDetailsProps) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return <p className="p-6">Please log in to view order details.</p>;
  }

  const { id } = await params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectDB();

  const order = (await Order.findOne({
    _id: id,
    userId: session.user.email.toLowerCase(),
  }).lean()) as unknown as OrderDetail | null;

  if (!order) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-3xl p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/orders"
            className="mb-2 inline-block text-sm text-gray-600 hover:underline"
          >
            ← Back to My Orders
          </Link>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Order #{order._id.toString()}
          </h1>
          <p className="text-sm text-gray-500">
            Placed on{" "}
            {new Date(order.createdAt).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>

        <span className="h-fit rounded bg-yellow-100 px-3 py-1 text-sm font-medium text-yellow-800">
          {order.status}
        </span>
      </div>

      <div className="mb-6 rounded-lg border p-5">
        <h2 className="mb-3 text-lg font-semibold">Delivery Details</h2>
        <div className="space-y-1 text-sm text-gray-700">
          <p>
            <span className="font-medium">Name:</span> {order.customerName}
          </p>
          <p>
            <span className="font-medium">Email:</span> {order.email}
          </p>
          <p>
            <span className="font-medium">Phone:</span> {order.phone}
          </p>
          <p>
            <span className="font-medium">Address:</span> {order.address}
          </p>
        </div>
      </div>

      <div className="rounded-lg border p-5">
        <h2 className="mb-4 text-lg font-semibold">Items Ordered</h2>

        <div className="space-y-4">
          {order.items.map((item, index) => (
            <div
              key={`${item.productId}-${index}`}
              className="flex items-center justify-between gap-4 border-b pb-4 last:border-b-0 last:pb-0"
            >
              <div className="flex items-center gap-4">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-16 w-16 rounded object-cover"
                />
                <div>
                  <Link
                    href={`/products/${item.productId}`}
                    className="font-semibold hover:underline"
                  >
                    {item.name}
                  </Link>
                  <p className="text-sm text-gray-600">
                    ₹{item.price} × {item.quantity}
                  </p>
                </div>
              </div>

              <p className="font-semibold">₹{item.price * item.quantity}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex justify-between border-t pt-4 text-lg font-bold">
          <span>Total Amount</span>
          <span>₹{order.totalPrice}</span>
        </div>
      </div>

      {order.status.toUpperCase() === "DELIVERED" && (
        <RequestReturnButton orderId={order._id.toString()} />
      )}
    </main>
  );
}
