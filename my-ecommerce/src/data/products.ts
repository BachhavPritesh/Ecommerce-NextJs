
export type Product={
    id: number;
    name:string;
    price:number;
    description:string;
    image:string;
}

export const products: Product[] = [
  {
    id: 1,
    name: "Wireless Headphones",
    price: 1999,
    description: "High-quality wireless sound",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30a?w=500",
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