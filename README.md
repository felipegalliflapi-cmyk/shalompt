# 💰 FinFlow — Controle Financeiro Pessoal PWA

App de controle financeiro minimalista, inspirado no design macOS, instalável na tela inicial do iPhone.

## ✨ Funcionalidades

- **Entradas do mês**: Cadastre salário, freelas e extras com data real de recebimento
- **Cálculo dinâmico**: Saldo, orçamento diário e dias restantes calculados automaticamente
- **Despesas fixas**: Aluguel, assinaturas, contas — descontadas automaticamente no dia de cobrança
- **Registro de gastos**: Lançamento manual ou via colagem de texto/comprovante
- **Dashboard inteligente**: Saúde financeira, limite diário, próxima entrada prevista
- **PWA instalável**: Funciona offline, instala na tela inicial do iPhone/Android
- **100% local**: Todos os dados ficam no seu dispositivo (IndexedDB)

## 🚀 Deploy no Vercel

### Opção 1 — Via GitHub (recomendado)
1. Suba este repositório no GitHub
2. Acesse [vercel.com](https://vercel.com) → **New Project** → Importe o repositório
3. O Vercel detecta Vite automaticamente. Clique em **Deploy**
4. Pronto! URL gerada automaticamente

### Opção 2 — Vercel CLI
```bash
npm install -g vercel
npm install
vercel --prod
```

## 💻 Desenvolvimento local

```bash
npm install
npm run dev
```

Acesse `http://localhost:5173`

## 📱 Instalar no iPhone

1. Abra o app no Safari
2. Toque no botão **Compartilhar** (quadrado com seta)
3. Selecione **"Adicionar à Tela de Início"**
4. Confirme com **"Adicionar"**

## 🏗️ Estrutura do projeto

```
finflow/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Dashboard.jsx       # Tela principal com saldo e orçamento
│   │   ├── Incomes.jsx         # Gerenciar entradas do mês
│   │   ├── Expenses.jsx        # Histórico de gastos
│   │   ├── FixedExpenses.jsx   # Despesas fixas recorrentes
│   │   ├── AddExpenseSheet.jsx # Sheet para adicionar gasto
│   │   └── TabBar.jsx          # Navegação inferior
│   ├── store/
│   │   └── AppContext.jsx      # Estado global + ações
│   ├── utils/
│   │   ├── db.js               # IndexedDB wrapper
│   │   └── finance.js          # Cálculos financeiros + detectores
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── vite.config.js              # PWA configurado
├── vercel.json
└── package.json
```

## 🧠 Como o cálculo funciona

1. Usuário cadastra entradas com **data real** de recebimento
2. O app usa apenas o dinheiro **já recebido** (data ≤ hoje)
3. Desconta gastos variáveis registrados + fixas cujo dia já passou
4. Divide o saldo restante pelos dias até a **próxima entrada** (ou fim do mês)
5. Resultado = **orçamento diário** disponível

## 🛠️ Stack

- **React 18** + **Vite 5**
- **vite-plugin-pwa** (Service Worker + manifest)
- **IndexedDB** (armazenamento persistente local)
- **DM Sans + DM Mono** (tipografia)
- Zero dependências de UI — CSS puro com design system próprio
