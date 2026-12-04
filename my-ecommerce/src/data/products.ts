
export type Product = {
  id: number;
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
}

export const products: Product[] = [
  {
    id: 1,
    name: "Wireless Headphones",
    price: 1999,
    description: "High-quality wireless sound",
    image:
      "https://imgs.search.brave.com/eWOPkyXMbAdYot-PGkpzfgPJ4emfFC7kkCp67zoahQ4/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9pbWFn/ZXMucGhpbGlwcy5j/b20vaXMvaW1hZ2Uv/cGhpbGlwc2NvbnN1/bWVyL3Rwdl84NDAw/Mz8kcG5nJCZ3aWQ9/NDEwJmhlaT00MTAm/Zml0PWNvbnN0cmFp/bg",
    category: "Electronics",
  },
  {
    id: 2,
    name: "Smart Watch",
    price: 2999,
    description: "Track your daily activities",
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500",
    category: "Electronics",
  },
  {
    id: 3,
    name: "Running Shoes",
    price: 2499,
    description: "Comfortable everyday shoes",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500",
    category: "Fashion",
  },
  {
    id: 4,
    name: "Backpack",
    price: 1499,
    description: "Perfect for travel and work",
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500",
    category: "Accessories",
  },
  {
    id: 5,
    name: "Shirt",
    price: 1939,
    description: "High-quality cotton shirt",
    image:
      "https://imgs.search.brave.com/1mH7cZ35ZpjnJTYyUOtocuLGAVwZZNlWrKDcmeABfHI/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9jZWxp/by5pbi9jZG4vc2hv/cC9maWxlcy8xNTY5/MTItMTg5MC1EQUZM/SVhfVkVSVFNBVUdF/LVdFQjMtMV8xLmpw/Zz92PTE3NzYwODI5MTMmd2lkdGg9NDAw",
    category: "Fashion",
  },
];
