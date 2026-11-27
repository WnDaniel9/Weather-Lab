import { useEffect } from "react";
import { createTiltController } from "./tilt";

// Liga o efeito 3D dos cartões enquanto `enabled` for verdadeiro.
// Só funciona com mouse (ponteiro "fino" e com hover): no celular e no tablet fica desligado.
export function useTilt(enabled: boolean) {
  useEffect(() => {
    if (!enabled || typeof window.matchMedia !== "function") return;

    const mouseLike = window.matchMedia("(hover: hover) and (pointer: fine)");
    let stop: (() => void) | null = null;

    // Reavalia se o aparelho trocar de tipo de ponteiro (ex.: notebook com tela de toque).
    const sync = () => {
      stop?.();
      stop = mouseLike.matches ? createTiltController(document) : null;
    };

    sync();
    mouseLike.addEventListener("change", sync);

    return () => {
      mouseLike.removeEventListener("change", sync);
      stop?.();
    };
  }, [enabled]);
}
