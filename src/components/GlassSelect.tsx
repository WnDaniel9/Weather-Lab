import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

import { Check, ChevronDown } from "lucide-react";

import { useSettings } from "../settings/settingsContext";

import "./GlassSelect.css";

/* ==========================================================================
   Lista de seleção de vidro (substitui o <select> nativo nas Configurações)

   O menu de um <select> é desenhado pelo sistema (cinza, quadrado, diferente em
   cada celular) e não aceita estilo. Este componente desenha o menu como um painel
   de vidro, com as opções em linhas grandes, e mantém o que o <select> tinha:
   - teclado: Enter/Espaço/setas abrem; setas, Home e End andam; Enter escolhe; Esc fecha;
     digitar uma letra pula para a primeira opção que começa com ela;
   - leitor de tela: botão com aria-haspopup="listbox" e lista com role="listbox";
   - fecha ao clicar fora ou ao sair com Tab.
   Ao fechar, o menu faz a mesma animação da abertura, ao contrário.
   ========================================================================== */

export interface GlassSelectOption<T extends string> {
  value: T;
  label: string;
  hint?: string; // texto menor, à direita (ex.: o país)
}

interface GlassSelectProps<T extends string> {
  label: string; // nome acessível (o mesmo do título da linha)
  value: T | null; // null: nada escolhido, mostra o placeholder
  options: GlassSelectOption<T>[];
  onChange: (value: T) => void;
  placeholder?: string;
}

type MenuState = "closed" | "open" | "closing";

export function GlassSelect<T extends string>({ label, value, options, onChange, placeholder }: GlassSelectProps<T>) {
  const { reducedMotion } = useSettings();
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [menu, setMenu] = useState<MenuState>("closed");
  const [active, setActive] = useState(0);

  const selectedIndex = options.findIndex((option) => option.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null;
  const isOpen = menu === "open";

  function open() {
    setActive(selectedIndex >= 0 ? selectedIndex : 0);
    setMenu("open");
  }

  // Fecha tocando a animação de saída (ou na hora, com movimento reduzido).
  function close({ focusButton = true } = {}) {
    setMenu((current) => (current === "closed" ? current : reducedMotion ? "closed" : "closing"));
    if (focusButton) buttonRef.current?.focus();
  }

  function choose(index: number) {
    const option = options[index];
    if (!option) return;
    if (option.value !== value) onChange(option.value);
    close();
  }

  // Clique fora fecha. Esc também, mesmo sem o foco no botão (o Safari não dá foco a
  // botões no clique, então o onKeyDown do botão não receberia a tecla).
  useEffect(() => {
    if (!isOpen) return;

    const dismiss = () => setMenu((current) => (current === "closed" ? current : reducedMotion ? "closed" : "closing"));

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) dismiss();
    };

    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape" && document.activeElement !== buttonRef.current) dismiss();
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, reducedMotion]);

  // A opção ativa sempre visível dentro da lista (listas longas rolam).
  useEffect(() => {
    if (!isOpen) return;
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, isOpen]);

  function onKeyDown(event: KeyboardEvent) {
    const last = options.length - 1;

    if (!isOpen) {
      if (["Enter", " ", "ArrowDown", "ArrowUp"].includes(event.key)) {
        event.preventDefault();
        open();
      }
      return;
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActive((index) => Math.min(index + 1, last));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActive((index) => Math.max(index - 1, 0));
        break;
      case "Home":
        event.preventDefault();
        setActive(0);
        break;
      case "End":
        event.preventDefault();
        setActive(last);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(active);
        break;
      case "Escape":
        event.preventDefault();
        close();
        break;
      case "Tab":
        close({ focusButton: false });
        break;
      default:
        // Digitar uma letra pula para a primeira opção que começa com ela.
        if (event.key.length === 1) {
          const letter = event.key.toLocaleLowerCase();
          const found = options.findIndex((option) => option.label.toLocaleLowerCase().startsWith(letter));
          if (found >= 0) setActive(found);
        }
    }
  }

  return (
    <div className={`glass-select ${menu !== "closed" ? "glass-select-open" : ""}`} ref={rootRef}>
      <button
        aria-activedescendant={isOpen ? `${id}-option-${active}` : undefined}
        aria-controls={`${id}-list`}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={label}
        className="glass-select-button"
        onClick={() => (isOpen ? close() : open())}
        onKeyDown={onKeyDown}
        ref={buttonRef}
        role="combobox"
        type="button"
      >
        <span className={selected ? "glass-select-value" : "glass-select-value glass-select-placeholder"}>
          {selected?.label ?? placeholder ?? ""}
        </span>
        <ChevronDown aria-hidden="true" className="glass-select-chevron" />
      </button>

      {menu !== "closed" && (
        <ul
          aria-label={label}
          className={menu === "closing" ? "glass-select-menu glass-select-menu-closing" : "glass-select-menu"}
          id={`${id}-list`}
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget && menu === "closing") setMenu("closed");
          }}
          ref={listRef}
          role="listbox"
        >
          {options.map((option, index) => (
            <li
              aria-selected={option.value === value}
              className={[
                "glass-select-option",
                index === active ? "glass-select-option-active" : "",
                option.value === value ? "glass-select-option-selected" : "",
              ].join(" ")}
              data-index={index}
              id={`${id}-option-${index}`}
              key={option.value}
              onClick={() => choose(index)}
              onPointerEnter={() => setActive(index)}
              role="option"
              // Cada opção entra um pouco depois da anterior (cascata curta).
              style={{ animationDelay: `${Math.min(index, 8) * 28}ms` }}
            >
              <span className="glass-select-option-label">{option.label}</span>
              {option.hint && <small>{option.hint}</small>}
              {option.value === value && <Check aria-hidden="true" className="glass-select-check" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
