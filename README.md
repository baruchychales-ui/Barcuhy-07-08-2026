# Baruchy Chalés - Aplicação Web & Servidor Express

Aplicação oficial do **Baruchy Chalés** (Aquidauana - MS), desenvolvida com React, TypeScript, Tailwind CSS, Vite e Express.

## 🚀 Como Rodar o Projeto Localmente

### 1. Pré-requisitos
- Node.js (versão 18 ou superior)
- npm ou yarn

### 2. Instalação das Dependências
```bash
npm install
```

### 3. Configuração de Variáveis de Ambiente
Crie um arquivo `.env` na raiz do projeto baseado no `.env.example`:

```env
GEMINI_API_KEY="Sua_Chave_da_API_Gemini_Aqui"
```

### 4. Executando em Modo de Desenvolvimento
```bash
npm run dev
```
O servidor Express subirá em `http://localhost:3000` integrando o Vite como middleware.

### 5. Compilação para Produção
```bash
npm run build
```

### 6. Executando a Versão de Produção
```bash
npm start
```

---

## 🛠️ Tecnologias Utilizadas
- **Frontend:** React 19, TypeScript, Tailwind CSS, Lucide React, Motion
- **Backend:** Express, Node.js, @google/genai (Gemini AI Concierge)
- **Bundler / Compilador:** Vite & esbuild
