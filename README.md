<div align="center">

# Weather Lab

**Uma aplicação web de clima com previsão detalhada, qualidade do ar e um globo 3D interativo.**

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-1a1a1a?style=for-the-badge&logo=typescript&logoColor=3178C6)
![Three.js](https://img.shields.io/badge/Three.js-1a1a1a?style=for-the-badge&logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-1a1a1a?style=for-the-badge&logo=vite&logoColor=FFD62E)
![Licença MIT](https://img.shields.io/badge/licença-MIT-4ee58b?style=for-the-badge)

[Ver demo](https://weather-lab-wn.vercel.app/) · [Portfólio](https://danielwnsite.vercel.app/) · [Reportar um problema](https://github.com/WnDaniel9/Weather-Lab/issues)

<img src="docs/01-inicio.png" alt="Página inicial do Weather Lab com o clima de São Paulo" width="900" />

</div>

---

## Sobre o projeto

O **Weather Lab** é uma aplicação web de clima que roda direto no navegador, sem instalação e sem cadastro. Você busca qualquer cidade do mundo e vê o tempo agora, a previsão por hora e para os próximos 7 dias, a qualidade do ar e um globo 3D com as camadas de clima do planeta.

A interface usa cartões de vidro translúcido sobre um fundo de aurora boreal, com efeito 3D que acompanha o mouse, transições suaves entre as abas e um modo mais leve para o celular. Tudo está disponível em português, inglês e espanhol.

O projeto foi feito com **React** e **TypeScript**, o globo é renderizado com **Three.js**, e os dados vêm da API aberta da **Open-Meteo**.

## Funcionalidades

**Clima e previsão**
- Clima atual com temperatura, sensação térmica e condição do tempo
- Previsão por hora e para os próximos 7 dias
- Aba **Previsão** com cartões detalhados: vento com bússola, índice UV, nascer e pôr do sol, fase da lua, umidade, pressão, chuva e risco de tempestade
- Avisos de chuva e tempestade calculados a partir da previsão
- Indicadores da página inicial escolhidos por você (vento, umidade, UV, pressão, rajadas e outros)

**Busca de cidades**
- Sugestões enquanto você digita, com as cidades maiores e as capitais primeiro
- Nomes corretos em português do Brasil, como "Ottawa, Ontário, Canadá" e "Dublin, Irlanda"
- Aceita o nome da cidade em português ou em inglês ("Nova York" ou "New York", "Colônia" ou "Cologne")
- Lista de **cidades salvas**, com acesso rápido ao clima de cada uma, e buscas recentes

**Qualidade do ar**
- Índice atual (AQI) com escala de cores e recomendação de saúde
- Previsão das próximas 24 horas, com o melhor e o pior horário
- Concentração de cada poluente: PM2,5, PM10, ozônio, NO₂, SO₂ e CO

**Globo 3D**
- Planeta interativo: arraste para girar e use a roda do mouse ou o gesto de pinça para aproximar
- Camadas de **nuvens, temperatura, chuva, vento e pressão**, com legenda
- Linha do tempo para ver a previsão de agora, daqui a 6, 12 e 24 horas
- Clique em qualquer ponto do planeta para ver os valores daquele lugar

**Configurações**
- Unidades de temperatura (°C/°F), vento (km/h, m/s ou mph), pressão (hPa ou inHg) e chuva (mm ou polegadas)
- Idioma da interface: português, inglês ou espanhol, detectado automaticamente na primeira visita
- Tema escuro, claro ou automático, além de opções para reduzir o vidro e os movimentos
- Página inicial e cidade padrão, atualização automática dos dados e alertas no navegador
- Opção para limpar os dados salvos neste navegador

**Experiência**
- Cartões de vidro com **efeito 3D** que acompanha o cursor e luz que segue o mouse
- Transições suaves entre as abas, com os cartões entrando em cascata
- Layout responsivo, com uma "ilha" de navegação flutuante no celular
- Modo leve no celular e no tablet, que mantém o visual de vidro sem pesar na rolagem
- Respeita a preferência de **movimento reduzido** do sistema
- Tela de erro com botão de recarregar, em vez de uma página em branco

## Capturas de tela

<table>
  <tr>
    <td><img src="docs/02-busca.png" alt="Busca de cidades com sugestões" /></td>
    <td><img src="docs/03-previsao.png" alt="Aba Previsão com cartões detalhados" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Busca com sugestões</sub></td>
    <td align="center"><sub>Previsão detalhada</sub></td>
  </tr>
  <tr>
    <td><img src="docs/04-mapas.png" alt="Globo 3D com a camada de nuvens" /></td>
    <td><img src="docs/05-qualidade-do-ar.png" alt="Aba Qualidade do ar" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Globo 3D com camadas de clima</sub></td>
    <td align="center"><sub>Qualidade do ar</sub></td>
  </tr>
  <tr>
    <td><img src="docs/06-configuracoes.png" alt="Aba Configurações" /></td>
    <td><img src="docs/07-tema-claro.png" alt="Página inicial no tema claro" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Configurações</sub></td>
    <td align="center"><sub>Tema claro</sub></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><img src="docs/08-mobile.png" alt="Versão mobile" width="260" /></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><sub>Versão mobile</sub></td>
  </tr>
</table>

## Tecnologias

- [React 19](https://react.dev/) e [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/) para desenvolvimento e build
- [Three.js](https://threejs.org/) para o globo 3D, com `OrbitControls`
- [Lucide](https://lucide.dev/) nos ícones
- CSS puro, sem biblioteca de interface
- [Open-Meteo](https://open-meteo.com/) para previsão do tempo, qualidade do ar e busca de cidades

## Decisões técnicas

- **Globo carregado sob demanda:** o Three.js só é baixado ao abrir a aba Mapas, e o download começa quando o mouse passa pelo ícone. A primeira visita fica leve.
- **Efeito 3D sem re-render:** um único ouvinte de eventos para a página inteira atualiza variáveis CSS, uma vez por quadro (`requestAnimationFrame`), e o efeito usa só `transform` e `opacity`.
- **Rolagem fluida:** o brilho que percorre a borda dos cartões só se move no cartão sob o mouse. Animado em todos ao mesmo tempo, ele obrigava o navegador a redesenhar cada cartão a cada quadro.
- **Busca de cidades precisa:** o país vem do próprio navegador (`Intl.DisplayNames`), os estados dos EUA e as províncias do Canadá vêm de tabelas próprias, e as traduções da base GeoNames passam por correções para o português do Brasil. A busca roda no idioma do app e em inglês ao mesmo tempo, e os resultados são ordenados por relevância.
- **Unidades só na exibição:** a API é sempre consultada em unidades métricas e a conversão acontece ao mostrar o valor. Trocar de unidade não faz uma nova requisição.
- **Textos tipados:** o dicionário em português é a referência. Inglês e espanhol precisam ter exatamente as mesmas chaves, e o TypeScript acusa qualquer falta.
- **Último clima salvo:** se a rede falhar, o app mostra o último clima da mesma cidade (até 12 horas) com um aviso, em vez de uma tela vazia.

## Como rodar localmente

Pré-requisito: [Node.js](https://nodejs.org/) 20.19 ou superior.

```bash
# clonar o repositório
git clone https://github.com/WnDaniel9/Weather-Lab.git
cd Weather-Lab

# instalar as dependências
npm install

# iniciar o servidor de desenvolvimento
npm run dev
```

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

Para verificar o código:

```bash
npm run lint
```

## Estrutura do projeto

```
src/
├── components/
│   ├── AirQualityPage.tsx    # Aba Qualidade do ar
│   ├── ForecastPage.tsx      # Aba Previsão
│   ├── MapPage.tsx           # Globo 3D (carregado sob demanda)
│   ├── MapData.ts            # Grade de dados das camadas do globo
│   ├── SettingsPage.tsx      # Aba Configurações
│   ├── GlassSelect.tsx       # Lista de seleção de vidro
│   └── AppErrorBoundary.tsx  # Tela de erro com botão de recarregar
├── effects/
│   ├── tilt.ts               # Efeito 3D dos cartões
│   └── useTilt.ts
├── i18n/
│   ├── pt.ts, en.ts, es.ts   # Textos nos três idiomas
│   ├── translations.ts
│   └── useI18n.ts
├── settings/
│   ├── settings.ts           # Configurações e validação
│   ├── places.ts             # Nomes e ordem das cidades na busca
│   ├── units.ts              # Conversão de unidades
│   ├── storage.ts            # Dados salvos no navegador
│   └── ...
├── App.tsx                   # Página inicial, busca, navegação e transições
├── Layout.css                # Espaçamento e escala em telas grandes
├── Motion.css                # Animações de entrada e efeitos
├── MobileLite.css            # Modo leve para celular e tablet
└── theme.css                 # Tema claro e opções de acessibilidade
```

## Dados e privacidade

Nada é enviado para um servidor próprio. As buscas e a previsão são consultadas diretamente na Open-Meteo, e a sua localização só é usada quando você pede: no botão "Ver clima da minha localização" ou se escolher "Minha localização" como cidade de abertura.

As configurações, as cidades salvas, as buscas recentes e o último clima consultado ficam no `localStorage` do navegador (chaves que começam com `weather-lab-`). A opção **Limpar dados** nas Configurações, ou limpar os dados do site no navegador, apaga tudo.

## Próximos passos

- [ ] Testes automatizados
- [ ] Funcionar offline como aplicativo instalável (PWA)
- [ ] Gráficos de temperatura e chuva ao longo da semana
- [ ] Camadas do globo com mais resolução

## Créditos

- Dados do tempo: [Open-Meteo.com](https://open-meteo.com/), sob a licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). O plano gratuito é para uso não comercial.
- Imagem da Terra: NASA Blue Marble, distribuída pelo pacote [three-globe](https://github.com/vasturiano/three-globe).
- Ícones: [Lucide](https://lucide.dev/).

## Autor

**Winicius Daniel**

- Portfólio: [danielwnsite.vercel.app](https://danielwnsite.vercel.app/)
- LinkedIn: [winicius-daniel](https://www.linkedin.com/in/winicius-daniel-89b4a7279/)
- GitHub: [@WnDaniel9](https://github.com/WnDaniel9)

Se o projeto foi útil ou interessante para você, deixe uma estrela no repositório.

## Licença

Distribuído sob a licença MIT. Veja o arquivo `LICENSE` para mais informações.
