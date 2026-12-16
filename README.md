# Kaubum — Obsidiana Lab (E-commerce & Cibersegurança OWASP)

E-commerce didático (*Red Team vs Blue Team*) desenvolvido no módulo de cibersegurança do IFSP, aplicando controles defensivos contra riscos do **OWASP Top 10** em Node.js e Express, com persistência em SQLite ou MySQL e interface animada com GSAP.

## 🛡️ Controles de Segurança Implementados

- **Sessões seguras (A01 / A07):** cookies `HttpOnly` e `SameSite=Strict`, armazenamento apenas do hash SHA do identificador de sessão no banco e rota de encerramento global (`/api/logout-all`).
- **Criptografia de PII em repouso:** `AES-256-GCM` com AAD (*Additional Authenticated Data*) vinculado ao contexto do usuário (`u<id>:<campo>`) para CPF, telefone, endereço e cartão, além de mascaramento nas respostas de perfil.
- **Integridade de negócio (A04):** cálculo de preços, validação de estoque e frete executados exclusivamente no servidor, ignorando valores enviados pelo cliente.
- **Proteção CSRF & Cabeçalhos (A05):** padrão *double-submit cookie* (`X-CSRF-Token`) com verificação de `Origin`, `Helmet`, `Content-Security-Policy`, `Permissions-Policy` e limitação de requisições (`express-rate-limit`).
- **Validação & Sanitização:** senhas fortes com `bcryptjs`, validação de CPF, algoritmo de Luhn para cartão, higienização contra tags HTML e remoção de caracteres de controle ASCII/Bidi Unicode.

## 🛠️ Stack

- **Back-end:** Node.js (>= 18), Express 4, `helmet`, `express-rate-limit`, `bcryptjs`, `cookie-parser`
- **Banco de Dados:** SQLite (`better-sqlite3`) e MySQL (`mysql2`)
- **Front-end:** HTML5, CSS3, JavaScript, GSAP
- **Testes:** Runner nativo `node:test` (`node --test`) com SQLite em memória

## 🚀 Como Executar

```bash
npm install
npm start       # inicia o servidor na porta 3000 (configurável via .env)
```

### Scripts disponíveis

```bash
npm test            # executa a suíte de testes unitários e de integração HTTP
npm run simulate:once  # executa uma simulação de tráfego com traffic-generator.js
```

## 🧪 Cobertura dos Testes (`test/server.test.js`)

- Integridade do catálogo de produtos (`catalog.js`).
- Cifragem/decifragem `AES-256-GCM` e rejeição de adulteração de AAD (`src/crypto.js`).
- Validadores, sanitização, CPF, Luhn, máscaras e regras de quantidade (`src/validators.js`).
- Integração HTTP: cabeçalhos CSP/`Permissions-Policy`, bloqueio CSRF (`403`), cadastro, login, perfil mascarado, checkout, `/api/logout-all` e dashboard administrativo.
