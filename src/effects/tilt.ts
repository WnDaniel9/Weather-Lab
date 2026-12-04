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
  // A logo (aberta na Início, flutuante nas outras abas) e as abas de Configurações.
  ".home-brand", ".weather-brand-floating", ".set-nav-item",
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

const POSITION_VARIABLES = ["--tilt-x", "--tilt-y"];

function rest(card: HTMLElement) {
  card.removeAttribute(TILT_ACTIVE_ATTRIBUTE);
  card.style.setProperty("--tilt-x", "0deg");
  card.style.setProperty("--tilt-y", "0deg");
  
}

// Liga o efeito. Devolve a função que desliga tudo e devolve os cartões ao normal.
export function createTiltController(root: Document = document): () => void {
  let active: HTMLElement | null = null;
  let frame = 0;
  let x = 0;
  let y = 0;

  /* Retângulo do cartão PARADO, medido quando o mouse entra nele.
     As contas usam este retângulo, e não o atual: inclinado, o cartão muda de forma e o canto
     "foge" de baixo do cursor. Medindo o inclinado, perto da borda o navegador acha que o mouse
     saiu, o tilt desliga, o cartão volta, o mouse "entra" de novo... e o cartão treme.
     Guardamos também a rolagem da página naquele momento, para corrigir se a página rolar. */
  let restRect: RectLike | null = null;
  let restScrollX = 0;
  let restScrollY = 0;

  const view = root.defaultView;

  function measureRest(card: HTMLElement) {
    restRect = card.getBoundingClientRect();
    restScrollX = view?.scrollX ?? 0;
    restScrollY = view?.scrollY ?? 0;
  }

  // Onde o cartão parado está agora (descontando a rolagem da página desde a medição).
  function currentRest(): RectLike | null {
    if (!restRect) return null;
    return {
      left: restRect.left - ((view?.scrollX ?? 0) - restScrollX),
      top: restRect.top - ((view?.scrollY ?? 0) - restScrollY),
      width: restRect.width,
      height: restRect.height,
    };
  }

  function insideRest(px: number, py: number) {
    const rect = currentRest();
    return rect !== null && px >= rect.left && px <= rect.left + rect.width && py >= rect.top && py <= rect.top + rect.height;
  }

  function paint() {
    frame = 0;
    if (!active || !active.isConnected) {
      active = null;
      return;
    }
    const values = computeTilt(currentRest() ?? active.getBoundingClientRect(), x, y);
    if (!values) {
      // O cursor saiu do cartão (por exemplo, a página rolou por baixo dele).
      release();
      return;
    }
    const style = active.style;
    style.setProperty("--tilt-x", `${values.tiltX.toFixed(2)}deg`);
    style.setProperty("--tilt-y", `${values.tiltY.toFixed(2)}deg`);

    style.setProperty("--light-x", `${values.lightX.toFixed(1)}%`);
    style.setProperty("--light-y", `${values.lightY.toFixed(1)}%`);
  }

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(paint);
  };

  function onPointerMove(event: PointerEvent) {
    if (event.pointerType !== "mouse") return; // toque e caneta não usam o tilt
    const target = event.target instanceof Element ? event.target : null;
    let card = target?.closest<HTMLElement>(TILT_SELECTOR) ?? null;

    // O canto inclinado saiu de baixo do cursor, mas o cursor ainda está onde o cartão fica parado:
    // continua no mesmo cartão (é isso que evita o tremor na borda).
    // (Se o cursor entrou de verdade em outro cartão vizinho, esse outro tem prioridade.)
    const enteredAnotherCard = card !== null && card !== active && insideCard(card, event);

    if (card !== active && active?.isConnected && insideRest(event.clientX, event.clientY) && !enteredAnotherCard) {
      card = active;
    }

    if (card !== active) {
      if (active) rest(active);
      active = card;
      if (card) measureRest(card);
    }
    if (!card) return;

    // O React pode trocar o className do cartão; garantimos que o nosso continua lá.
    if (!card.classList.contains(TILT_CLASS)) card.classList.add(TILT_CLASS);
    card.setAttribute(TILT_ACTIVE_ATTRIBUTE, "true");
    x = event.clientX;
    y = event.clientY;
    schedule();
  }

  // O cursor está mesmo dentro de outro cartão (e não só passando pelo canto inclinado do atual)?
  function insideCard(card: HTMLElement, event: PointerEvent) {
    const rect = card.getBoundingClientRect();
    return event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
  }

  function release() {
    if (active) rest(active);
    active = null;
    restRect = null;
  }

  // Rolou uma lista por dentro (ex.: previsão de 7 dias no celular): o cartão parado mudou de lugar.
  // Rolou a página: o retângulo guardado já é corrigido pela rolagem.
  const onScroll = (event: Event) => {
    if (!active) return;
    const scroller = event.target;
    if (scroller instanceof Element && scroller.contains(active)) measureRest(active);
    if (!insideRest(x, y)) {
      release();
      return;
    }
    schedule();
  };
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
