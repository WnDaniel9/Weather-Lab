# Weather Lab

Aplicativo de clima com visual de **vidro líquido**: previsão detalhada, qualidade do ar e um **globo 3D** com camadas de clima. Interface em português, inglês e espanhol.

**Demo:** https://weather-lab-wn.vercel.app/

<!-- Coloque aqui um print ou GIF curto (15 a 20 s) mostrando Início, Previsão e o globo.
![Weather Lab](docs/preview.png) -->

## O que tem

- **Início:** clima atual da cidade, vento, umidade, máxima e mínima, previsão por hora e dos próximos 7 dias.
- **Previsão:** cartões detalhados (índice UV, nascer e pôr do sol, umidade, vento, pressão e mais).
- **Qualidade do ar:** índice atual, previsão e cada poluente separado.
- **Mapas:** globo 3D (three.js) com camadas de clima e marcador da cidade.
- **Cidades salvas:** lista própria, com acesso rápido ao clima de cada uma.
- **Configurações:** unidades (temperatura °C/°F, vento km/h, m/s ou mph, pressão hPa ou inHg, chuva mm ou polegadas), idioma (pt-BR, en-US, es), tema claro/escuro/automático, vidro e movimento reduzidos, atualização manual ou automática, avisos de chuva e tempestade, página e cidade inicial, limpar dados locais.
- **Mobile:** navegação em "ilha" flutuante e um modo mais leve (sem desfoque pesado nem animações caras).
- **Acessibilidade:** respeita `prefers-reduced-motion`; o efeito 3D dos cartões só vale para mouse.

## Stack

React 19 · TypeScript · Vite · three.js · lucide-react · CSS puro (sem biblioteca de UI)

Dados: [Open-Meteo](https://open-meteo.com/) (previsão, qualidade do ar e busca de cidades).

## Decisões técnicas

- **Carregamento sob demanda do globo:** o three.js só é baixado ao abrir a aba Mapas (e é pré-carregado quando o mouse passa pelo ícone). Na primeira visita saem cerca de 106 KB de JS e 18 KB de CSS (comprimidos com gzip); o globo vem num pacote separado de cerca de 139 KB.
- **Unidades só na exibição:** a API sempre é consultada em unidades métricas; a conversão acontece ao mostrar o valor. Trocar de unidade não gera nova requisição.
- **Configurações centralizadas:** um único objeto salvo no `localStorage`, validado ao ler (valores inválidos voltam ao padrão), com o idioma escolhido pelo navegador na primeira visita.
- **Textos tipados:** o dicionário em português é a referência; inglês e espanhol precisam ter exatamente as mesmas chaves, e o TypeScript acusa qualquer falta.
- **Último clima salvo:** se a rede falhar, o app mostra o último clima da mesma cidade (até 12 h) com um aviso, em vez de uma tela vazia.
- **Efeito 3D nos cartões** com delegação de eventos, atualização limitada a um quadro por vez (`requestAnimationFrame`) e só `transform`/`opacity`, para não pesar.
- **Tema claro** gerado a partir do escuro com conversão de cor no espaço OKLab, depois ajustado à mão.
- **Rede de segurança:** erro inesperado mostra uma tela com botão de recarregar, e uma falha no globo não derruba o resto do app.

## Como rodar

```bash
npm install
npm run dev       # desenvolvimento
npm run build     # versão de produção
npm run lint      # verificação de código
```

Requer Node.js 20.19 ou mais novo (exigência do Vite).

## Créditos e licenças

- Dados do tempo: [Open-Meteo.com](https://open-meteo.com/), licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). O plano gratuito é para uso não comercial.
- Textura da Terra: NASA Blue Marble, usada pelo pacote [three-globe](https://github.com/vasturiano/three-globe) e carregada via jsDelivr.
- Ícones: [lucide](https://lucide.dev/).

## Limitações conhecidas

- As camadas do globo são aproximadas (grade de 15°), servem para dar noção geral e não para previsão local.
- Ainda sem testes automatizados.

## Autor

Winicius Daniel · [Portfólio](https://danielwnsite.vercel.app/) · [GitHub](https://github.com/WnDaniel9) · [LinkedIn](https://www.linkedin.com/in/winicius-daniel-89b4a7279/)
