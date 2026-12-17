/* =========================================================
   Sabores do Mundo — js/app.js
   Versão SEM servidor: cadastro e login são SIMULADOS no próprio
   navegador usando localStorage (os dados ficam só neste computador).
   ========================================================= */

const CHAVE_USUARIOS = 'sabores_usuarios';
const CHAVE_SESSAO = 'sabores_sessao';

/* ---------- acesso ao armazenamento do navegador ---------- */
function ler(chave, padrao) {
  try {
    const valor = localStorage.getItem(chave);
    return valor ? JSON.parse(valor) : padrao;
  } catch (erro) {
    return padrao;
  }
}

function gravar(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
    return true;
  } catch (erro) {
    return false;
  }
}

function usuarioLogado() {
  const nome = ler(CHAVE_SESSAO, null);
  if (!nome) return null;
  return ler(CHAVE_USUARIOS, []).find((u) => u.username === nome) || null;
}

/* ---------- mensagens ---------- */
function mostrarMensagem(texto, tipo) {
  const el = document.getElementById('mensagem');
  if (!el) return;
  el.textContent = texto;
  el.className = 'mensagem ' + (tipo || 'erro');
}

/* ---------- barra de navegação (Login / Cadastro / Logout) ---------- */
function montarNavegacao() {
  const nav = document.getElementById('nav-principal');
  if (!nav) return;

  if (usuarioLogado()) {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.textContent = 'Logout';
    botao.style.marginLeft = 'auto';
    botao.addEventListener('click', fazerLogout);
    nav.appendChild(botao);
  } else {
    nav.insertAdjacentHTML(
      'beforeend',
      '<a href="login.html" class="botao-padrao">Login</a>' +
      '<a href="cadastro.html" class="botao-padrao">Cadastro</a>'
    );
  }
}

/* ---------- saudação da home ---------- */
function montarSaudacao() {
  const titulo = document.getElementById('saudacao');
  const usuario = usuarioLogado();
  if (titulo && usuario) {
    titulo.textContent = 'Seja bem-vindo ' + usuario.username + ' ao Sabores do Mundo!';
  }
}

/* ---------- cadastro ---------- */
function tratarCadastro(evento) {
  evento.preventDefault();
  const f = evento.target;
  const username = f.username.value.trim();
  const firstname = f.firstname.value.trim();
  const lastname = f.lastname.value.trim();
  const email = f.email.value.trim();
  const senha = f.senha.value;

  if (!username || !firstname || !email || !senha) {
    return mostrarMensagem('Preencha username, primeiro nome, email e senha.');
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return mostrarMensagem('Digite um email válido.');
  }
  if (senha.length < 6) {
    return mostrarMensagem('A senha precisa ter pelo menos 6 caracteres.');
  }

  const usuarios = ler(CHAVE_USUARIOS, []);
  if (usuarios.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
    return mostrarMensagem('Usuário já cadastrado. Escolha outro username.');
  }

  usuarios.push({ username, firstname, lastname, email, senha });
  if (!gravar(CHAVE_USUARIOS, usuarios)) {
    return mostrarMensagem('Seu navegador bloqueou o armazenamento. Tente outro navegador.');
  }
  window.location.href = 'login.html?cadastro=ok';
}

/* ---------- login ---------- */
function tratarLogin(evento) {
  evento.preventDefault();
  const f = evento.target;
  const username = f.username.value.trim();
  const senha = f.senha.value;

  const usuario = ler(CHAVE_USUARIOS, []).find(
    (u) => u.username.toLowerCase() === username.toLowerCase() && u.senha === senha
  );

  if (!usuario) {
    return mostrarMensagem('Usuario ou senha invalidos.');
  }
  if (!gravar(CHAVE_SESSAO, usuario.username)) {
    return mostrarMensagem('Seu navegador bloqueou o armazenamento. Tente outro navegador.');
  }
  window.location.href = 'index.html';
}

/* ---------- logout ---------- */
function fazerLogout() {
  try { localStorage.removeItem(CHAVE_SESSAO); } catch (erro) { /* ignora */ }
  window.location.href = 'index.html';
}

/* ---------- inicialização ---------- */
document.addEventListener('DOMContentLoaded', () => {
  montarNavegacao();
  montarSaudacao();

  const formCadastro = document.getElementById('form-cadastro');
  if (formCadastro) formCadastro.addEventListener('submit', tratarCadastro);

  const formLogin = document.getElementById('form-login');
  if (formLogin) {
    formLogin.addEventListener('submit', tratarLogin);
    if (new URLSearchParams(window.location.search).get('cadastro') === 'ok') {
      mostrarMensagem('Conta criada com sucesso! Faça login para entrar.', 'ok');
    }
  }
});
