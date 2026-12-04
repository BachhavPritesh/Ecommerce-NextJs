import {create} from 'zustand';

type CartItem = {
  id: number;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

type CartStore = {
  cart: CartItem[];
  addToCart: (product: {
    id: number;
    name: string;
    price: number;
    image: string;
  }) => void;

  increaseQuantity:(id:number)=>void;
  decreaseQuantity:(id:number)=>void;

  removeFromCart:(id:number)=>void;
};

export const useCartStore = create<CartStore>((set) => ({
  cart: [],
addToCart: (product)=>set((state)=>{
    const existingItem = state.cart.find((item)=>(item.id === product.id));

    if(existingItem){
      return {
        cart: state.cart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        ),
      };
    }
     return {
        cart: [...state.cart, { ...product, quantity: 1 }],
      };
}),

increaseQuantity:(id)=>(
  set((state)=>({
    cart:state.cart.map(
      (item)=>item.id === id ? {...item,quantity:item.quantity+1}:item
    )
  }))
),

decreaseQuantity: (id) =>
  set((state) => ({
    cart: state.cart
      .map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
      .filter((item) => item.quantity > 0),
  })),

  removeFromCart:(id)=>set((state)=>({
    cart: state.cart.filter((item)=>(item.id!==id))
  })),
}));