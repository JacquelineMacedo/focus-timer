# Focus Timer 💜

> Um cronômetro de foco minimalista que usa visão computacional pra te avisar quando você pega no celular.

![status](https://img.shields.io/badge/status-protótipo-purple) ![stack](https://img.shields.io/badge/stack-React%20%2B%20TensorFlow.js-EC4899) ![license](https://img.shields.io/badge/license-MIT-FACC15)

---

## ✨ O que faz

- **Pomodoro clássico**: cronômetro com presets de 15 / 25 / 45 / 60 min e botões Iniciar, Pausar, Resetar
- **Câmera inteligente**: pede acesso à webcam e usa IA pra detectar quando você está com o celular na mão
- **Alerta MSN-style**: quando flagra o celular, a tela sacode, abre um popup gigante com "FOCO" e toca uma sirene contínua até você baixar o celular
- **Painel de foco**: tempo focado, contador de distrações e score em tempo real
- **4 temas visuais**: lilac, blush, violet e cream — troca a paleta inteira
- **100% no navegador**: nenhum dado sai da sua máquina, sem backend, sem servidor de IA

---

## 🛠 Stack

| Camada | Tecnologia |
|---|---|
| UI | React 18 (via CDN, sem build step) |
| Estilo | CSS custom properties + Geist + Instrument Serif |
| Detecção | TensorFlow.js + COCO-SSD (modelo `lite_mobilenet_v2`) |
| Câmera | WebRTC `getUserMedia` |
| Som | Web Audio API (sintetizado, sem arquivos) |

Não precisa instalar Node, npm, build tool, nada. Tudo é browser-native.

---

## 📋 Pré-requisitos

- Um navegador moderno: **Chrome, Edge, Brave ou Safari 15+**
- Uma webcam (se quiser testar a detecção real)
- ~6 MB de download na primeira vez (modelo de IA, depois fica em cache)

> ⚠️ **Importante**: a API de câmera (`getUserMedia`) só funciona em `https://` ou `http://localhost`. **Não funciona abrindo o `index.html` direto do disco** (`file://`). Você **precisa** rodar via servidor local — instruções abaixo.

---

## 🚀 Rodando localmente

### Opção 1 — Python (já vem no Mac/Linux, instalar no Windows)

```bash
# Vai pra pasta do projeto
cd focus-timer

# Sobe um servidor na porta 8000
python3 -m http.server 8000
```

Abre no navegador: **http://localhost:8000**

### Opção 2 — Node.js (`npx serve`)

```bash
cd focus-timer
npx serve
```

A saída do comando mostra o link, geralmente **http://localhost:3000**.

### Opção 3 — VS Code Live Server

1. Instala a extensão [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer)
2. Abre a pasta do projeto no VS Code
3. Clique com o botão direito em `index.html` → **Open with Live Server**
4. Abre sozinho no navegador, geralmente em **http://127.0.0.1:5500**

### Opção 4 — qualquer servidor estático

Funciona com `live-server`, `http-server`, `caddy file-server`, `nginx`… qualquer coisa que sirva HTML estático.

---

## 🎥 Ativando a câmera

1. Abre o app no navegador (via localhost)
2. Vai até o **Painel de foco**
3. No tile **Câmera inteligente** (4º card), clica em **"Ativar"**
4. O navegador vai pedir permissão de câmera → **Permitir**
5. Espera 2–4 segundos enquanto o modelo de IA (~6 MB) é baixado pela primeira vez
6. Quando aparecer o vídeo ao vivo com o badge **LIVE**, está pronto
7. Pega o celular pra testar — em segundos o alerta FOCO deve disparar

### Modo Debug

Quando a câmera estiver ativa, clica no **ícone de olho** ao lado do switch. Ele mostra as **bounding boxes** do que o modelo está detectando em tempo real, com classe + nível de confiança. Útil pra calibrar.

---

## 📂 Estrutura do projeto

```
focus-timer/
├── index.html           # Ponto de entrada — abre esse arquivo
├── styles.css           # Todo o CSS, design tokens, temas
├── vision.js            # Wrapper do TFJS + WebCam + sons (Web Audio)
├── components.jsx       # Componentes React: TopBar, Hero, Timer, Controls, Settings
├── dashboard.jsx        # Componentes do Painel: stats, CameraTile, AutoDistractionAlert
├── app.jsx              # Composição final do App + estado global
├── tweaks-panel.jsx     # Painel de tweaks (utilitário, não usado por padrão)
└── README.md            # Este arquivo
```

> 💡 Os arquivos `.jsx` são transpilados em tempo real pelo Babel Standalone (carregado via CDN no `index.html`). Não tem etapa de build.



## 🎨 Customizando

### Trocar tema visual

Quatro paletas inclusas — clica nos swatches em **Personalize seu foco → Tema visual**:
- **Lilac** (padrão): roxo lavanda + rosa claro
- **Blush**: rosa magenta como cor principal
- **Violet**: roxo profundo, mais sério
- **Cream**: fundo mel quente, blobs amarelos

### Ajustar a sensibilidade da detecção

No `vision.js`, dentro do `constructor`, edite:

```js
this.minScore = 0.20;     // Confiança mínima (0.0 a 1.0) pra disparar — quanto menor, mais sensível
this.hitsToFire = 1;      // Frames consecutivos detectando antes de disparar
this.tickMs = 400;        // Intervalo entre inferências (em ms)
this.cooldownMs = 8000;   // Tempo mínimo entre alertas se o celular não sair do quadro
```

### Mudar tempo de auto-close do alerta

No `vision.js`, o popup fecha quando o celular fica fora do quadro por 3 frames (~1.2s). Pra ajustar, em `_tick()`:

```js
if (this.absentFrames >= 3) {   // mude esse 3
  this.lastFireAt = 0;
}
```

E no `app.jsx`, no callback `onFrame`, mesma lógica:

```js
if (phoneAbsentRef.current >= 3 && ...) {   // mude esse 3
```

---

## 🐛 Problemas comuns

| Problema | Solução |
|---|---|
| **"Permissão negada"** ao clicar Ativar | Clica no cadeado da barra de endereço → permite câmera → recarrega a página |
| **"Câmera não encontrada"** | Nenhuma webcam detectada no sistema. Conecte uma ou rode em outra máquina |
| **Câmera funciona mas a detecção nunca dispara** | Liga o modo Debug (ícone de olho) — se o modelo não desenha caixa amarela em volta do celular, abaixa o `minScore` em `vision.js` |
| **Som não toca** | Navegadores bloqueiam áudio até o primeiro clique do usuário. Como "Ativar câmera" já é um clique, isso destrava. Se ainda não tocar, clica em qualquer lugar da página primeiro |
| **Página carrega em branco** | Você está abrindo via `file://`. Precisa rodar via `localhost` (veja seção [Rodando localmente](#-rodando-localmente)) |
| **Modelo demora pra carregar** | A primeira vez baixa ~6 MB do COCO-SSD. Depois fica em cache do navegador |

---

## 📜 Licença

MIT — usa, modifica, compartilha à vontade. Se postar adaptações, dá um crédito 💜

---

Feito com foco (e algumas distrações) por uma tech girl.
