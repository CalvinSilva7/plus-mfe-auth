# Manual de UI — plus-mfe-auth

Documentação da interface do microfrontend de autenticação do projeto **Plus**. Este manual descreve como os componentes do MUI são usados neste projeto, não o funcionamento geral da biblioteca.

---

## Sumário

1. [Tema e Identidade Visual](#tema-e-identidade-visual)
2. [Telas](#telas)
   - [Login](#login)
   - [Cadastro](#cadastro)
   - [Perfil](#perfil)
   - [Painel Admin](#painel-admin)
3. [Componentes MUI Utilizados](#componentes-mui-utilizados)
4. [Fluxo de Navegação](#fluxo-de-navegação)
5. [Estados dos Componentes](#estados-dos-componentes)

---

## Tema e Identidade Visual

O tema é configurado em `src/main.tsx` via `createTheme` e aplicado globalmente com `ThemeProvider`.

### Paleta de Cores

| Token | Valor | Uso |
|---|---|---|
| `primary.main` | `#1976d2` | Botões primários, ícones de destaque, AppBar do shell |
| `secondary.main` | `#9c27b0` | Chip de role `admin` |
| `background.default` | `#f5f5f5` | Fundo de todas as telas |
| `error.main` | (padrão MUI) | Alertas de erro, ícone de acesso negado |
| `text.secondary` | (padrão MUI) | Labels informativos (ex: "E-mail", "Membro desde") |

### Chips de Role

Cada role tem uma cor semântica fixa, definida no mapa `roleColors` presente em `ProfilePage` e `AdminPanel`:

| Role | Cor MUI (`color` prop) | Aparência |
|---|---|---|
| `admin` | `secondary` | Roxo `#9c27b0` |
| `gestor` | `info` | Azul informativo |
| `vendedor` | `success` | Verde |

### Tipografia

Usa a tipografia padrão do MUI (Roboto). Hierarquia aplicada no projeto:

| Variante | Onde é usada |
|---|---|
| `h4` | Títulos das telas de Login e Cadastro |
| `h5` | Título "Meu Perfil" na tela de Perfil |
| `h4` + `h3` | Título e número nos cards de estatística do Admin |
| `body1` | Dados do usuário (email, data) |
| `body2` | Labels de campo (ex: "E-mail", "Membro desde") e texto de link de navegação |

### Espaçamento

O espaçamento segue o sistema de `sx` do MUI (múltiplos de 8px):

| Contexto | Propriedade | Valor |
|---|---|---|
| Padding interno do Card (formulários) | `p` | `4` → 32px |
| Margem lateral do Card em mobile | `mx` | `2` → 16px |
| Margem superior da tela de Perfil | `mt` | `4` → 32px |
| Gap entre ícone e texto no Perfil | `gap` | `2` → 16px |
| Botão de submit (top) | `mt` | `2` → 16px |

### Larguras

| Componente | `maxWidth` |
|---|---|
| Card de Login e Cadastro | `400px` |
| Card de Perfil (`Box` container) | `500px` |
| Tela de Acesso Negado (`Container`) | `sm` (600px) |

---

## Telas

### Login

**Rota:** `/login`  
**Arquivo:** `src/pages/LoginPage.tsx`

![Tela de Login](docs/tela-login.png)

Tela pública de autenticação. Exibe um formulário centralizado verticalmente na tela. Após login bem-sucedido, redireciona para `/dashboard` via `navigate`.

**Estrutura visual:**
- Fundo cinza claro (`background.default: #f5f5f5`) ocupando a tela toda (`minHeight: 100vh`)
- Card branco centralizado com sombra padrão do MUI
- Título `h4`: **Plus — Entrar**
- Campo de e-mail (`type="email"`, `autoComplete="email"`)
- Campo de senha (`type="password"`, `autoComplete="current-password"`)
- Botão de submit azul (`variant="contained"`, `size="large"`, `fullWidth`)
- Link para a tela de Cadastro: "Não tem conta? **Cadastre-se**"

**Validações (client-side):**
- E-mail obrigatório
- Senha obrigatória com mínimo de 6 caracteres

---

### Cadastro

**Rota:** `/register`  
**Arquivo:** `src/pages/RegisterPage.tsx`

![Tela de Cadastro](docs/tela-cadastro.png)

Tela pública de criação de conta. Segue o mesmo padrão visual da tela de Login. Após cadastro bem-sucedido, redireciona para `/dashboard`.

**Estrutura visual:**
- Idêntica ao Login em layout e dimensões
- Título `h4`: **Plus — Cadastro**
- Campo de e-mail
- Campo de senha (`autoComplete="new-password"`)
- Campo de confirmação de senha (`autoComplete="new-password"`)
- Botão de submit: **CADASTRAR**
- Link para Login: "Já tem conta? **Entre**"

**Validações (client-side):**
- E-mail obrigatório
- Senha obrigatória com mínimo de 6 caracteres
- Confirmação de senha deve coincidir com a senha

---

### Perfil

**Rota:** `/profile` (protegida por `AuthGuard`)  
**Arquivo:** `src/pages/ProfilePage.tsx`

![Contexto pós-login com AppBar do shell](docs/tela-perfil.png)

> A screenshot acima mostra o shell (`plus-shell`) com AppBar de navegação após o login. A tela de Perfil em si é renderizada dentro desse contexto.

Tela autenticada que exibe os dados do usuário logado e permite editar o e-mail. Os dados são buscados da API ao montar o componente.

**Estrutura visual:**
- `Box` com `maxWidth: 500px` centralizado com `mx: "auto"` e `mt: 4`
- Card com `p: 4`
- Cabeçalho: ícone `PersonIcon` (48px, cor `primary.main`) + nome da seção + `Chip` de role
- `Divider` separando cabeçalho das informações
- Bloco de texto: label `body2` (ex: "E-mail") + valor `body1`
- Bloco de data de criação: "Membro desde" + data formatada `pt-BR`
- `Divider` antes da área de edição
- Botão **Editar E-mail** (`variant="outlined"`) → expande o formulário de edição inline

**Modo de edição (inline):**
- `TextField` "Novo E-mail"
- Botão **Salvar** (`variant="contained"`) com `CircularProgress` durante o salvamento
- Botão **Cancelar** (`variant="text"`)

**Feedback de ação:**
- `Snackbar` com `autoHideDuration: 4000ms` no canto inferior
- `Alert` interno com `severity="success"` ou `severity="error"`

---

### Painel Admin

**Rota:** `/admin` (protegida por `AuthGuard` com `allowedRoles={["admin"]}`)  
**Arquivo:** `src/pages/AdminPanel.tsx`

Tela exclusiva para administradores. Exibe estatísticas do sistema e uma tabela de usuários com ação de desativação.

**Estrutura visual:**
- Título `h4`: **Painel Admin**
- `Grid` com 2 cards de estatística lado a lado (responsivo: `xs=12 sm=6`)
  - Card 1: ícone `PeopleIcon` (azul) + número `h3` + texto "Usuários Ativos"
  - Card 2: ícone `VpnKeyOffIcon` (vermelho) + número `h3` + texto "Tokens Revogados"
- `TableContainer` com `Paper` e `Table` de usuários

**Colunas da tabela:**
| Coluna | Conteúdo |
|---|---|
| E-mail | Texto do e-mail |
| Role | `Chip` colorido com o papel do usuário |
| Status | `Chip` `variant="outlined"` — verde "Ativo" / cinza "Inativo" |
| Criado em | Data formatada `pt-BR` |
| Ações | Botão **Desativar** (`color="error"`, `variant="outlined"`, `size="small"`) |

> O botão **Desativar** só aparece se: o usuário está ativo **e** não é o próprio admin logado.

---

## Componentes MUI Utilizados

### Componentes por tela

| Componente | Login | Cadastro | Perfil | Admin |
|---|:---:|:---:|:---:|:---:|
| `Box` | ✓ | ✓ | ✓ | ✓ |
| `Card` / `CardContent` | ✓ | ✓ | ✓ | ✓ |
| `Typography` | ✓ | ✓ | ✓ | ✓ |
| `TextField` | ✓ | ✓ | ✓ | — |
| `Button` | ✓ | ✓ | ✓ | ✓ |
| `CircularProgress` | ✓ | ✓ | ✓ | ✓ |
| `Alert` | ✓ | ✓ | ✓ | ✓ |
| `Link` | ✓ | ✓ | — | — |
| `Chip` | — | — | ✓ | ✓ |
| `Divider` | — | — | ✓ | — |
| `Snackbar` | — | — | ✓ | ✓ |
| `Table` / `TableBody` / `TableCell` / `TableContainer` / `TableHead` / `TableRow` | — | — | — | ✓ |
| `Paper` | — | — | — | ✓ |
| `Grid` / `Grid item` | — | — | — | ✓ |
| `Container` | — | — | — | `AuthGuard` |

### Ícones utilizados

| Ícone | Onde | Cor |
|---|---|---|
| `PersonIcon` | Cabeçalho do Perfil | `primary.main` |
| `PeopleIcon` | Card de usuários ativos no Admin | `primary.main` |
| `VpnKeyOffIcon` | Card de tokens revogados no Admin | `error.main` |
| `BlockIcon` | Tela de acesso negado (`AuthGuard`) | `error.main` |

---

## Fluxo de Navegação

```
┌─────────────┐     login bem-sucedido      ┌─────────────────┐
│  /login     │ ─────────────────────────── ▶│  /dashboard     │
│  (público)  │                              │  (shell)        │
└─────────────┘                              └─────────────────┘
      │                                             │
      │ "Cadastre-se"                               │ PERFIL (AppBar)
      ▼                                             ▼
┌─────────────┐     cadastro bem-sucedido   ┌─────────────────┐
│  /register  │ ─────────────────────────── ▶│  /profile       │
│  (público)  │                              │  (autenticado)  │
└─────────────┘                              └─────────────────┘
      │
      │ "Entre"                             ┌─────────────────┐
      └─────────────────────────────────── ▶│  /login         │
                                            └─────────────────┘

                                            ┌─────────────────┐
                                            │  /admin         │
                                            │  (role: admin)  │
                                            └─────────────────┘
```

**Regras de roteamento:**

| Situação | Comportamento |
|---|---|
| Usuário não autenticado acessa rota protegida | `AuthGuard` redireciona para `/login` |
| Usuário sem role `admin` acessa `/admin` | `AuthGuard` exibe tela "Acesso Negado" |
| Rota não encontrada (`*`) | Redireciona para `LoginPage` |
| Login ou cadastro bem-sucedido | Redireciona para `/dashboard` com `replace: true` (sem histórico) |

---

## Estados dos Componentes

### TextField

Os `TextField`s usam o modo `outlined` (padrão do MUI) em todas as telas.

| Estado | Visual |
|---|---|
| Repouso | Borda cinza, label flutuante acima |
| Foco | Borda azul (`primary.main`), label colorida |
| Preenchido com autocomplete do browser | Fundo amarelado (comportamento nativo do browser, visível na screenshot de login) |

### Button (submit)

| Estado | Visual |
|---|---|
| Normal | Fundo `primary.main` (#1976d2), texto branco em caixa alta |
| Loading (`disabled={loading}`) | Desabilitado + `CircularProgress size=24` substituindo o texto |
| Hover | Fundo levemente mais escuro (padrão MUI) |

### Alert (erros de formulário)

Aparece acima dos campos quando há erro de validação ou de API. Usa `severity="error"` com ícone e fundo vermelho claro. Removido quando um novo envio bem-sucedido ocorre.

### Snackbar (feedback de ação)

Usado em Perfil e Admin para feedback pós-ação.

| Propriedade | Valor |
|---|---|
| Posição | Canto inferior da tela (padrão MUI) |
| Duração | 4000ms (`autoHideDuration`) |
| Severidade | `success` (verde) ou `error` (vermelho) |
| Fechamento | Automático por timer ou pelo botão `onClose` do `Alert` interno |

### CircularProgress (loading de tela)

Usado em dois contextos:

| Contexto | Tamanho | Posição |
|---|---|---|
| Loading da tela de Perfil ou Admin (busca inicial) | Padrão | Centralizado com `mt: 10` |
| Loading dentro de botão de submit | `size=24` | Substitui o texto do botão |
| AuthGuard aguardando verificação de sessão | Padrão | Centralizado com `minHeight: 60vh` |

### Chip (roles e status)

| Uso | `variant` | `size` |
|---|---|---|
| Role do usuário (Perfil, Admin) | Preenchido (padrão) | `small` |
| Status ativo/inativo (Admin) | `outlined` | `small` |
