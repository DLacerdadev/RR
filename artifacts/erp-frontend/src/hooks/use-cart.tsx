import { createContext, useContext, useCallback, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetCart,
  getGetCartQueryKey,
  useAddCartItem,
  useUpdateCartItem,
  useRemoveCartItem,
  useClearCart,
  useCheckoutCart,
} from "@workspace/api-client-react";
import { useAuth } from "./use-auth";

interface CartContextValue {
  cartData: ReturnType<typeof useGetCart>["data"] | undefined;
  isLoading: boolean;
  totalItems: number;
  addItem: (productId: string, quantity?: number) => Promise<void>;
  updateItem: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  checkout: (notes?: string) => Promise<unknown>;
  refetch: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const isCliente = user?.role === "cliente";
  const queryClient = useQueryClient();

  const { data: cartData, isLoading, refetch } = useGetCart({
    query: { enabled: isCliente },
  });

  const addMutation = useAddCartItem();
  const updateMutation = useUpdateCartItem();
  const removeMutation = useRemoveCartItem();
  const clearMutation = useClearCart();
  const checkoutMutation = useCheckoutCart();

  const invalidateCart = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
  }, [queryClient]);

  const addItem = useCallback(async (productId: string, quantity = 1) => {
    await addMutation.mutateAsync({ data: { product_id: productId, quantity } });
    invalidateCart();
  }, [addMutation, invalidateCart]);

  const updateItem = useCallback(async (itemId: string, quantity: number) => {
    await updateMutation.mutateAsync({ itemId, data: { quantity } });
    invalidateCart();
  }, [updateMutation, invalidateCart]);

  const removeItem = useCallback(async (itemId: string) => {
    await removeMutation.mutateAsync({ itemId });
    invalidateCart();
  }, [removeMutation, invalidateCart]);

  const clearCart = useCallback(async () => {
    await clearMutation.mutateAsync();
    invalidateCart();
  }, [clearMutation, invalidateCart]);

  const checkout = useCallback(async (notes?: string) => {
    const result = await checkoutMutation.mutateAsync({ data: { notes } });
    invalidateCart();
    return result;
  }, [checkoutMutation, invalidateCart]);

  const totalItems = cartData?.data?.total_items ?? 0;

  return (
    <CartContext.Provider value={{
      cartData,
      isLoading,
      totalItems,
      addItem,
      updateItem,
      removeItem,
      clearCart,
      checkout,
      refetch,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart deve ser usado dentro de CartProvider");
  return ctx;
}
