export function animateToCart(button: HTMLButtonElement, imageUrl?: string) {
  if (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    typeof button.animate !== "function"
  ) {
    return;
  }

  const target = Array.from(
    document.querySelectorAll<HTMLElement>("[data-cart-animation-target]"),
  ).find((link) => link.getClientRects().length > 0);
  if (!target) return;

  const start = button.getBoundingClientRect();
  const end = target.getBoundingClientRect();
  const size = 38;
  const x = end.left + end.width / 2 - (start.left + start.width / 2);
  const y = end.top + end.height / 2 - (start.top + start.height / 2);

  const thumbnail = document.createElement("span");
  thumbnail.setAttribute("aria-hidden", "true");
  thumbnail.textContent = "+1";
  Object.assign(thumbnail.style, {
    position: "fixed",
    left: `${start.left + (start.width - size) / 2}px`,
    top: `${start.top + (start.height - size) / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    display: "grid",
    placeItems: "center",
    overflow: "hidden",
    borderRadius: "50%",
    backgroundColor: "#FCE7EF",
    color: "#3A2A2F",
    boxShadow: "0 2px 10px #3a2a2f40",
    pointerEvents: "none",
    zIndex: "60",
  });

  if (imageUrl) {
    const image = document.createElement("img");
    image.alt = "";
    Object.assign(image.style, {
      position: "absolute",
      inset: "0",
      width: "100%",
      height: "100%",
      objectFit: "cover",
    });
    image.addEventListener("error", () => image.remove(), { once: true });
    image.src = imageUrl;
    thumbnail.append(image);
  }

  document.body.append(thumbnail);
  const animation = thumbnail.animate(
    [
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      {
        transform: `translate(${x * 0.75}px, ${y * 0.75 - 16}px) scale(0.65)`,
        opacity: 1,
        offset: 0.75,
      },
      { transform: `translate(${x}px, ${y}px) scale(0.25)`, opacity: 0 },
    ],
    { duration: 480, easing: "cubic-bezier(0.25, 0.6, 0.35, 1)" },
  );
  animation.onfinish = animation.oncancel = () => thumbnail.remove();
}
