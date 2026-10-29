# cnh4ocr

Gerador de Carteira Nacional de Habilitação (CNH) brasileira sintética para testes de OCR, visão computacional e validação de documentos.

---

## 🚀 Recursos

- **Geração Sintética Completa:** Nomes realistas, CPF e RG válidos com dígitos verificadores, categorias (A, B, C, D, E, AB, etc.), QR code Detran, datas coerentes e filiação.
- **Origens de Foto Flexíveis:**
  - 🌐 **API Online:** Fotos realistas via RandomUser API.
  - 👤 **Local (Offline):** Avatares vetoriais estilizados para funcionamento 100% offline.
  - 📁 **Do Arquivo / Upload:** Carregue qualquer imagem do seu computador ou smartphone.
  - 📷 **Câmera ao Vivo:** Abra a webcam ou câmera do celular, alinhe o rosto com guia 3x4 e tire a foto diretamente para a CNH.
- **Simulação de OCR (Degradação e Ruído):**
  - Rotação de ângulo (-45° a 45°)
  - Desfoque / Blur (0 a 10px)
  - Ruído granulado ajustável (Noise Canvas)
  - Efeito scanlines e escala de cinza (Grayscale)
  - Seleção de famílias tipográficas (JetBrains Mono, OCR-A, PT Sans Mono, Courier, Special Elite)
- **Exportação em Massa e Individual:**
  - Download individual da imagem em alta resolução (html2canvas x2)
  - Download separado de Frente e Verso
  - Geração em lote com exportação compactada em `.zip`

---

## 📂 Estrutura do Projeto

```text
cnh4ocr/
├── assets/
│   ├── css/
│   │   └── style.css            # Estilos da CNH, overlays e dark mode
│   ├── images/
│   │   ├── brasil-cnh.png       # Brasão e mapa do Brasil
│   │   ├── cnh.jpg              # Imagem modelo/referência
│   │   └── head-cnh.png         # Cabeçalho da CNH
│   └── js/
│       ├── app.js               # Controlador principal e eventos da UI
│       ├── mock-data.js         # Listas de nomes, cidades, estados e fontes
│       └── utils.js             # Geradores de CPF, RG, QR Code e efeitos
├── index.html                   # Interface principal (modo desenvolvimento)
├── server.js                    # Servidor de desenvolvimento estático leve
├── build.js                     # Script de build com obfuscador de JS e HTML
├── package.json                 # Dependências e scripts npm
├── docker-compose.yml           # Configuração de containers Docker (dev e build)
├── netlify.toml                 # Configuração de deploy no Netlify
└── README.md
```

---

## 🛠️ Modo de Desenvolvimento (via Docker)

> **Regra:** Não é necessário instalar Node.js ou pacotes diretamente no seu sistema operacional/VPS. Tudo roda isolado via Docker.

### 1. Iniciar na porta padrão (`8080`):

```bash
docker compose up dev
```

Acesse: [http://localhost:8080](http://localhost:8080)

### 2. Iniciar em uma porta customizada (ex: `3000`):

```bash
PORT=3000 docker compose up dev
```

Acesse: [http://localhost:3000](http://localhost:3000)

### 3. Ou usando comando direto `docker run`:

```bash
docker run --rm -it -p 8080:8080 -v $(pwd):/app -w /app node:20-alpine node server.js --port 8080
```

---

## 📦 Processo de Build (com JS e HTML Obfuscator)

O script `build.js` realiza:
1. Cópia recursiva de imagens (`assets/images/` -> `public/assets/images/`)
2. Inlining dos estilos locais (`assets/css/style.css`)
3. Concatenação e empacotamento dos scripts locais (`mock-data.js`, `utils.js`, `app.js`)
4. Conversão de caracteres não-BMP (emojis) para entidades HTML
5. Ofuscação de código JavaScript com `javascript-obfuscator` (control flow flattening, string array base64, dead code injection)
6. Ofuscação do HTML com `html-obfuscator`
7. Saída final salva em `public/index.html` pronta para produção

### Executar o Build via Docker:

```bash
docker compose run --rm build
```

Ou diretamente com Docker:

```bash
docker run --rm -v $(pwd):/app -w /app node:20-alpine sh -c "npm install && npm run build"
```

A pasta `public/` gerada conterá os arquivos finais ofuscados e estáticos.

---

## 🌐 Instruções de Deploy no Netlify

O projeto já inclui o arquivo `netlify.toml` pré-configurado para que o deploy ocorra de forma automática.

### Configuração no Painel do Netlify:

1. Acesse o [Netlify](https://app.netlify.com/) e clique em **Add new site** > **Import an existing project**.
2. Conecte sua conta do GitHub/GitLab/Bitbucket e selecione o repositório `cnh4ocr`.
3. Preencha as configurações de build:
   - **Branch to deploy:** `master` (ou sua branch principal)
   - **Base directory:** *(deixe em branco)*
   - **Build command:** `npm run build`
   - **Publish directory:** `public`
4. Clique em **Deploy site**.

A cada novo `git push` na branch configurada, o Netlify executará automaticamente `npm install && npm run build` e publicará a pasta `public`.
