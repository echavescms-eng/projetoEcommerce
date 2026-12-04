// ------------------------------- Tela de login -------------------------------

const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const senhaInput = document.getElementById('senha');
const emailErro = document.getElementById('emailErro');
const senhaErro = document.getElementById('senhaErro');
const toggleSenha = document.getElementById('toggleSenha');
const feedback = document.getElementById('loginFeedback');
const lembrar = document.getElementById('lembrar');

// Preenche o e-mail salvo, se o usuário marcou "Lembrar de mim" antes
try {
    const emailSalvo = localStorage.getItem('bizuEmail');
    if (emailSalvo) {
        emailInput.value = emailSalvo;
        lembrar.checked = true;
    }
} catch (e) { /* localStorage indisponível */ }

// Mostrar / ocultar senha
toggleSenha.addEventListener('click', () => {
    const visivel = senhaInput.type === 'text';
    senhaInput.type = visivel ? 'password' : 'text';
    toggleSenha.setAttribute('aria-pressed', String(!visivel));
    toggleSenha.setAttribute('aria-label', visivel ? 'Mostrar senha' : 'Ocultar senha');
});

function mostrarErro(input, span, mensagem) {
    span.textContent = mensagem;
    input.classList.toggle('login__input--invalido', mensagem !== '');
}

function validarEmail() {
    const valor = emailInput.value.trim();
    if (valor === '') {
        mostrarErro(emailInput, emailErro, 'Informe seu e-mail.');
        return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) {
        mostrarErro(emailInput, emailErro, 'Digite um e-mail válido.');
        return false;
    }
    mostrarErro(emailInput, emailErro, '');
    return true;
}

function validarSenha() {
    const valor = senhaInput.value;
    if (valor === '') {
        mostrarErro(senhaInput, senhaErro, 'Informe sua senha.');
        return false;
    }
    if (valor.length < 6) {
        mostrarErro(senhaInput, senhaErro, 'A senha deve ter pelo menos 6 caracteres.');
        return false;
    }
    mostrarErro(senhaInput, senhaErro, '');
    return true;
}

// Valida ao sair do campo
emailInput.addEventListener('blur', validarEmail);
senhaInput.addEventListener('blur', validarSenha);

loginForm.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    feedback.textContent = '';
    feedback.className = 'login__feedback';

    const emailOk = validarEmail();
    const senhaOk = validarSenha();
    if (!emailOk || !senhaOk) return;

    const botao = loginForm.querySelector('.login__submit');
    botao.disabled = true;
    botao.textContent = 'Entrando...';

    try {
        // Lembrar e-mail (nunca salve a senha no navegador)
        try {
            if (lembrar.checked) {
                localStorage.setItem('bizuEmail', emailInput.value.trim());
            } else {
                localStorage.removeItem('bizuEmail');
            }
        } catch (e) { /* localStorage indisponível */ }

        // TODO: substituir pela chamada real ao seu back-end, por exemplo:
        // const resposta = await fetch('/api/login', {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify({ email: emailInput.value.trim(), senha: senhaInput.value })
        // });
        // if (!resposta.ok) throw new Error('E-mail ou senha incorretos.');

        await new Promise((r) => setTimeout(r, 800)); // simulação

        feedback.textContent = 'Login realizado com sucesso! Redirecionando...';
        feedback.classList.add('login__feedback--sucesso');
        setTimeout(() => { window.location.href = 'index.html'; }, 1200);
    } catch (erro) {
        feedback.textContent = erro.message || 'Não foi possível entrar. Tente novamente.';
        feedback.classList.add('login__feedback--erro');
        botao.disabled = false;
        botao.textContent = 'Entrar';
    }
});