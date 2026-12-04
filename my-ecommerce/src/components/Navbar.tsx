import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="flex items-center justify-between border-b p-4">
      <h2 className="text-xl font-bold">
        <Link href="/">My Ecommerce Store</Link>
      </h2>

      <ul className="flex gap-6">
        <li>
          <Link href="/home">Home</Link>
        </li>
        <li>
          <Link href="/products">Products</Link>
        </li>
        <li>
          <Link href="/cart">Cart</Link>
        </li>
        <li>
          <Link href="/profile" >Profile</Link>
        </li>
      </ul>
    </nav>
  );
}