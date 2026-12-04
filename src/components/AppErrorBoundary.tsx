import { Component, type CSSProperties, type ReactNode } from "react";

// Última rede de segurança: se algo quebrar de forma inesperada, o app não fica em branco.
// Fica FORA das configurações, então não depende do idioma escolhido: usa o do navegador.

const MESSAGES = {
  pt: { title: "Algo deu errado", body: "O Weather Lab encontrou um problema inesperado. Recarregar a página costuma resolver.", button: "Recarregar página" },
  en: { title: "Something went wrong", body: "Weather Lab ran into an unexpected problem. Reloading the page usually fixes it.", button: "Reload page" },
  es: { title: "Algo salió mal", body: "Weather Lab encontró un problema inesperado. Recargar la página suele solucionarlo.", button: "Recargar página" },
};

function pickMessages() {
  const language = (typeof navigator !== "undefined" ? navigator.language : "pt").toLowerCase();
  return language.startsWith("es") ? MESSAGES.es : language.startsWith("pt") ? MESSAGES.pt : MESSAGES.en;
}

const screen: CSSProperties = {
  display: "grid", minHeight: "100vh", padding: 24, placeItems: "center", textAlign: "center",
  color: "#f2f8ff", fontFamily: 'Inter, "Segoe UI", system-ui, sans-serif',
  background: "linear-gradient(160deg, #02110d 0%, #03152c 52%, #1a0f22 100%)",
};

const button: CSSProperties = {
  marginTop: 20, padding: "12px 22px", border: "1px solid rgba(101,248,165,0.5)", borderRadius: 14,
  background: "rgba(3,37,51,0.6)", color: "#65f8a5", font: "inherit", cursor: "pointer",
};

export default class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("Erro inesperado no Weather Lab:", error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const text = pickMessages();
    return (
      <div role="alert" style={screen}>
        <div style={{ maxWidth: 420 }}>
          <h1 style={{ margin: 0, fontSize: 26 }}>{text.title}</h1>
          <p style={{ margin: "12px 0 0", color: "#c1d0da", lineHeight: 1.6 }}>{text.body}</p>
          <button onClick={() => window.location.reload()} style={button} type="button">{text.button}</button>
        </div>
      </div>
    );
  }
}
