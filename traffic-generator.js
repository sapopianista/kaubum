'use strict';
/**
 * SCRIPT DE SIMULAÇÃO DE ATIVIDADE CONTÍNUA (Red Team vs Blue Team Lab)
 * Cria a cada 5 minutos (configurável):
 * 1. Um novo usuário com dados válidos e credenciais
 * 2. Faz login na conta
 * 3. Cadastra um produto novo no marketplace
 * 4. Realiza uma transação/compra no checkout com cálculo de frete
 *
 * Suporta flag --once para executar apenas 1 ciclo imediatamente (ótimo para testes).
 */

const TARGET_URL = process.env.TARGET_URL || `http://127.0.0.1:${process.env.PORT || 3000}`;
// 5 minutos padrão (300.000 ms)
const INTERVAL_MS = Number(process.env.INTERVAL_MS) || (5 * 60 * 1000);
const ONCE = process.argv.includes('--once') || process.argv.includes('-1');

function genCPF() {
  const n = Array.from({ length: 9 }, () => Math.floor(Math.random() * 9));
  let d1 = n.reduce((acc, val, i) => acc + val * (10 - i), 0);
  d1 = ((d1 * 10) % 11) % 10;
  let d2 = [...n, d1].reduce((acc, val, i) => acc + val * (11 - i), 0);
  d2 = ((d2 * 10) % 11) % 10;
  return [...n, d1, d2].join('');
}

const FIRST_NAMES = ['Lucas', 'Arthur', 'Beatriz', 'Carlos', 'Mariana', 'Gabriel', 'Juliana', 'Rafael', 'Fernanda', 'Rodrigo', 'Camila', 'Thiago', 'Patricia', 'Bruno', 'Larissa'];
const LAST_NAMES = ['Silva', 'Santos', 'Oliveira', 'Souza', 'Rodrigues', 'Ferreira', 'Alves', 'Pereira', 'Lima', 'Gomes', 'Barbosa', 'Ribeiro', 'Martins', 'Carvalho'];

const PRODUCTS = [
  { nome: 'Bloco Adesivo para Anotações 400fls', preco: 28.9, cat: 'Papelaria', desc: 'Conjunto com 4 blocos autoadesivos reposicionáveis 76x76mm.' },
  { nome: 'Mousepad Ergonômico com Apoio em Gel', preco: 54.0, cat: 'Informática', desc: 'Base emborrachada antiderrapante e descanso de pulso macio.' },
  { nome: 'Adaptador Rede USB Gigabit Ethernet', preco: 79.0, cat: 'Periféricos', desc: 'Conexão RJ45 10/100/1000 Mbps via porta USB 3.0.' },
  { nome: 'Suporte Articulado de Mesa para Notebook', preco: 139.9, cat: 'Mobiliário', desc: 'Estrutura em alumínio anodizado para notebooks de 11 a 17 polegadas.' },
  { nome: 'Calculadora de Mesa 12 Dígitos Solar', preco: 42.5, cat: 'Eletrônicos', desc: 'Visor amplo inclinado com dupla alimentação solar e bateria.' },
  { nome: 'Hub USB-C 7 em 1 com Saída HDMI 4K', preco: 189.9, cat: 'Acessórios', desc: 'Expansão USB-C para HDMI, USB 3.0, leitor SD e Power Delivery 100W.' },
  { nome: 'Teclado Mecânico Compacto ABNT2', preco: 219.0, cat: 'Periféricos', desc: 'Switches táteis silenciosos, iluminação branca e cabo removível.' },
  { nome: 'Webcam Full HD 1080p com Microfone', preco: 145.0, cat: 'Informática', desc: 'Foco automático, tampa de privacidade e fixação universal para monitor.' }
];

async function runCycle(cycleNum) {
  const jar = new Map();

  function updateCookies(res) {
    const setCookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
    for (const sc of setCookies) {
      const [pair] = sc.split(';');
      const eq = pair.indexOf('=');
      if (eq > 0) {
        const k = pair.slice(0, eq).trim();
        const v = pair.slice(eq + 1).trim();
        if (v) jar.set(k, v);
        else jar.delete(k);
      }
    }
  }

  function cookieHeader() {
    return [...jar.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
  }

  async function api(path, { method = 'GET', body } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    const ck = cookieHeader();
    if (ck) headers.Cookie = ck;
    if (jar.has('csrf')) headers['X-CSRF-Token'] = jar.get('csrf');
    const res = await fetch(TARGET_URL + '/api' + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
    updateCookies(res);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.erro || `HTTP ${res.status}`);
    return data;
  }

  const timestamp = new Date().toLocaleTimeString('pt-BR');
  console.log(`\n=============================================================`);
  console.log(`[CICLO #${cycleNum}] Iniciando geração de dados às ${timestamp}`);
  console.log(`=============================================================`);

  // 1. Obter cookie CSRF inicial e catálogo disponível
  const cat = await api('/produtos');
  const availableProducts = cat.produtos || [];

  // 2. Criar Usuário
  const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
  const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
  const fullName = `${firstName} ${lastName}`;
  const userNum = Math.floor(Math.random() * 9000 + 1000);
  const email = `usuario.${Date.now()}.${userNum}@kaubum.local`;
  const password = `KaubumUser#${Math.floor(Math.random() * 900 + 100)}`;
  const cpf = genCPF();

  await api('/register', {
    method: 'POST',
    body: {
      nome: fullName,
      email,
      senha: password,
      cpf,
      telefone: `119${Math.floor(Math.random() * 90000000 + 10000000)}`,
      endereco: {
        cep: '01001000',
        rua: 'Avenida Paulista',
        numero: String(Math.floor(Math.random() * 900 + 10)),
        complemento: 'Conjunto ' + Math.floor(Math.random() * 150 + 10),
        bairro: 'Bela Vista',
        cidade: 'São Paulo',
        uf: 'SP'
      }
    }
  });
  console.log(` [1/3] 👤 Usuário criado com sucesso no banco:`);
  console.log(`       Nome: ${fullName}`);
  console.log(`       E-mail: ${email}`);
  console.log(`       Senha: ${password}`);
  console.log(`       CPF: ${cpf} (cifrado no banco com AES-256-GCM)`);

  // 3. Fazer Login
  await api('/login', { method: 'POST', body: { email, senha: password } });
  console.log(` [2/3] 🔐 Login efetuado com sucesso (sessão criada).`);

  // 4. Cadastrar Produto
  const prodTemplate = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
  const prodName = `${prodTemplate.nome} (Lote #${cycleNum}-${userNum})`;
  const prodStock = Math.floor(Math.random() * 20 + 5);
  const prodRes = await api('/produtos', {
    method: 'POST',
    body: {
      nome: prodName,
      preco: prodTemplate.preco,
      categoria: prodTemplate.cat,
      estoque: prodStock,
      descricao: prodTemplate.desc,
      imagem_url: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=600&q=80'
    }
  });
  console.log(` [3/3] 📦 Produto cadastrado no marketplace:`);
  console.log(`       ID: #${prodRes.id}`);
  console.log(`       Nome: "${prodName}"`);
  console.log(`       Preço: R$ ${prodTemplate.preco.toFixed(2)} | Estoque: ${prodStock} unidades`);

  // 5. Realizar Transação / Compra (Checkout)
  const targetProd = availableProducts.length > 0 ? availableProducts[Math.floor(Math.random() * Math.min(availableProducts.length, 5))] : { id: 1 };
  const orderRes = await api('/checkout', {
    method: 'POST',
    body: {
      itens: [{ id: targetProd.id, quantidade: Math.floor(Math.random() * 2 + 1) }],
      cvv: '888',
      cartao: {
        numero: '4532015112830366',
        validade: '12/30',
        titular: fullName.toUpperCase()
      }
    }
  });
  console.log(` [OK]  💳 Transação concluída com sucesso no banco:`);
  console.log(`       Pedido ID: #${orderRes.id}`);
  console.log(`       Valor Total: R$ ${orderRes.total.toFixed(2)}`);
  console.log(`       Comprador: ${fullName} (${email})`);
}

async function start() {
  console.log('=============================================================');
  console.log('  SIMULADOR AUTOMÁTICO DE TRÁFEGO KAUBUM (Blue Team Lab)');
  console.log(`  Alvo: ${TARGET_URL}`);
  console.log(`  Intervalo configurado: ${INTERVAL_MS / 60000} minutos (${INTERVAL_MS / 1000}s)`);
  if (ONCE) console.log('  Modo: Execução ÚNICA (--once)');
  console.log('=============================================================');

  let cycle = 1;
  const loop = async () => {
    try {
      await runCycle(cycle++);
      if (!ONCE) {
        const nextMin = Math.round(INTERVAL_MS / 60000);
        console.log(`\n⏳ Próximo ciclo agendado para daqui a ${nextMin} minutos...`);
      }
    } catch (err) {
      console.error(`\n❌ [ERRO NO CICLO] ${err.message}`);
    }
  };

  await loop();

  if (!ONCE) {
    setInterval(loop, INTERVAL_MS);
  } else {
    console.log('\n[CONCLUÍDO] Execução única finalizada com sucesso.\n');
  }
}

start();
