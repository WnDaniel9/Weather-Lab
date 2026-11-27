/* ==========================================================================
   Efeito 3D "tilt" dos cartões do Weather Lab (sem bibliotecas, sem re-render do React)

   Como funciona:
   - UM único "ouvinte" escuta o mouse na página inteira (delegação de eventos).
   - O cartão sob o cursor recebe, via variáveis CSS, o quanto inclinar e onde está a luz.
   - Quem desenha de verdade é o CSS (Tilt.css), só com transform e opacity:
     nada de React nem de layout sendo recalculado a cada movimento.
   ========================================================================== */

// Quais blocos reagem ao cursor. Para incluir um novo cartão, basta somar a classe dele aqui.
// Ficam de fora de propósito: o painel do mapa (o arraste gira o globo), o painel de configurações
// (tem formulários) e a barra de busca (é um campo de texto).
export const TILT_SELECTOR = [
  ".home-city", ".home-stat", ".home-hourly", ".home-day", ".home-alert",
  ".saved-city-card",
  ".fc-card",
  ".air-current", ".air-forecast", ".pollutant-card",
].join(", ");

export const TILT_CLASS = "lab-tilt";
export const TILT_ACTIVE_ATTRIBUTE = "data-lab-tilt";

const MAX_TILT_X = 6; // graus, para cima e para baixo
const MAX_TILT_Y = 8; // graus, para os lados
const REFERENCE_SIZE = 360; // cartões maiores que isso inclinam menos (para não "balançar" a tela)

export interface TiltValues {
  tiltX: number; // graus
  tiltY: number; // graus
  px: number; // posição do cursor no cartão, de -1 (esquerda) a 1 (direita)
  py: number; // de -1 (topo) a 1 (base)
  lightX: number; // % para a luz
  lightY: number;
}

interface RectLike { left: number; top: number; width: number; height: number }

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

// Matemática pura: dado o retângulo do cartão e a posição do cursor, devolve a inclinação.
// Devolve null se o cursor está fora do cartão.
export function computeTilt(rect: RectLike, x: number, y: number): TiltValues | null {
  if (rect.width <= 0 || rect.height <= 0) return null;
  const px = ((x - rect.left) / rect.width) * 2 - 1;
  const py = ((y - rect.top) / rect.height) * 2 - 1;
  if (Math.abs(px) > 1 || Math.abs(py) > 1) return null;

  // Cartões grandes inclinam menos; os pequenos chegam ao máximo.
  const intensity = clamp(REFERENCE_SIZE / Math.max(rect.width, rect.height), 0.35, 1);

  return {
    tiltX: -py * MAX_TILT_X * intensity, // cursor em cima: o topo "afunda"
    tiltY: px * MAX_TILT_Y * intensity, // cursor à direita: o lado direito "afunda"
    px,
    py,
    lightX: ((px + 1) / 2) * 100,
    lightY: ((py + 1) / 2) * 100,
  };
}

const POSITION_VARIABLES = ["--tilt-x", "--tilt-y", "--px", "--py"];

function rest(card: HTMLElement) {
  card.removeAttribute(TILT_ACTIVE_ATTRIBUTE);
  card.style.setProperty("--tilt-x", "0deg");
  card.style.setProperty("--tilt-y", "0deg");
  card.style.setProperty("--px", "0");
  card.style.setProperty("--py", "0");
}

// Liga o efeito. Devolve a função que desliga tudo e devolve os cartões ao normal.
export function createTiltController(root: Document = document): () => void {
  let active: HTMLElement | null = null;
  let frame = 0;
  let x = 0;
  let y = 0;

  function paint() {
    frame = 0;
    if (!active || !active.isConnected) {
      active = null;
      return;
    }
    const values = computeTilt(active.getBoundingClientRect(), x, y);
    if (!values) {
      // O cursor saiu do cartão (por exemplo, a página rolou por baixo dele).
      rest(active);
      active = null;
      return;
    }
    const style = active.style;
    style.setProperty("--tilt-x", `${values.tiltX.toFixed(2)}deg`);
    style.setProperty("--tilt-y", `${values.tiltY.toFixed(2)}deg`);
    style.setProperty("--px", values.px.toFixed(3));
    style.setProperty("--py", values.py.toFixed(3));
    style.setProperty("--light-x", `${values.lightX.toFixed(1)}%`);
    style.setProperty("--light-y", `${values.lightY.toFixed(1)}%`);
  }

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(paint);
  };

  function onPointerMove(event: PointerEvent) {
    if (event.pointerType !== "mouse") return; // toque e caneta não usam o tilt
    const target = event.target instanceof Element ? event.target : null;
    const card = target?.closest<HTMLElement>(TILT_SELECTOR) ?? null;

    if (card !== active) {
      if (active) rest(active);
      active = card;
    }
    if (!card) return;

    // O React pode trocar o className do cartão; garantimos que o nosso continua lá.
    if (!card.classList.contains(TILT_CLASS)) card.classList.add(TILT_CLASS);
    card.setAttribute(TILT_ACTIVE_ATTRIBUTE, "true");
    x = event.clientX;
    y = event.clientY;
    schedule();
  }

  function release() {
    if (active) rest(active);
    active = null;
  }

  const onScroll = () => { if (active) schedule(); };
  const onLeaveDocument = () => release();
  const onVisibility = () => { if (root.visibilityState !== "visible") release(); };

  root.addEventListener("pointermove", onPointerMove, { passive: true });
  root.addEventListener("scroll", onScroll, { passive: true, capture: true });
  root.addEventListener("pointerleave", onLeaveDocument);
  root.addEventListener("visibilitychange", onVisibility);
  root.defaultView?.addEventListener("blur", onLeaveDocument);

  return () => {
    root.removeEventListener("pointermove", onPointerMove);
    root.removeEventListener("scroll", onScroll, { capture: true });
    root.removeEventListener("pointerleave", onLeaveDocument);
    root.removeEventListener("visibilitychange", onVisibility);
    root.defaultView?.removeEventListener("blur", onLeaveDocument);
    if (frame) cancelAnimationFrame(frame);
    release();
    // Devolve todos os cartões ao estado original (sem classe nem variáveis).
    root.querySelectorAll<HTMLElement>(`.${TILT_CLASS}`).forEach((card) => {
      card.classList.remove(TILT_CLASS);
      card.removeAttribute(TILT_ACTIVE_ATTRIBUTE);
      [...POSITION_VARIABLES, "--light-x", "--light-y"].forEach((name) => card.style.removeProperty(name));
    });
  };
}
