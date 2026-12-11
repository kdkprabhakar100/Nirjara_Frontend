import { toast } from "react-toastify";

export function notifyCartAddition(productName: string) {
  if (window.matchMedia("(width < 640px)").matches) {
    toast.success("Added to cart", {
      toastId: "cart-added-mobile",
      hideProgressBar: true,
    });
    return;
  }

  toast.success(`${productName} added to cart 💖`);
}
