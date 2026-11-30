// Validação do formulário de contato (SCRUM-6).
// Impede o envio de dados inválidos e mostra o erro junto de cada campo.
(function () {
  var form = document.getElementById('form-contato');
  if (!form) return;

  var campos = {
    nome: document.getElementById('nome'),
    email: document.getElementById('email'),
    tel: document.getElementById('tel'),
    msg: document.getElementById('msg')
  };
  var ordem = ['nome', 'email', 'tel', 'msg'];

  // Cada validador devolve '' se estiver ok, ou a mensagem de erro.
  var validadores = {
    nome: function (v) {
      v = v.trim();
      if (!v) return 'Informe seu nome e sobrenome.';
      var palavras = v.split(/\s+/);
      var soLetras = /^[\p{L}'’-]+$/u;
      for (var i = 0; i < palavras.length; i++) {
        if (!soLetras.test(palavras[i])) return 'Use apenas letras no nome.';
      }
      if (palavras.length < 2 || palavras.some(function (p) { return p.length < 2; })) {
        return 'Informe nome e sobrenome.';
      }
      return '';
    },

    email: function (v) {
      v = v.trim();
      if (!v) return 'Informe seu e-mail.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
        return 'Informe um e-mail válido, como nome@exemplo.com.';
      }
      return '';
    },

    // Opcional: vazio é válido. Preenchido precisa ter DDD + número.
    tel: function (v) {
      v = v.trim();
      if (!v) return '';
      var d = v.replace(/\D/g, '');
      if ((d.length === 12 || d.length === 13) && d.indexOf('55') === 0) d = d.slice(2);
      var ddd = parseInt(d.slice(0, 2), 10);
      var ok = (d.length === 10 || d.length === 11) && ddd >= 11 && ddd <= 99;
      if (ok && d.length === 11 && d.charAt(2) !== '9') ok = false;
      return ok ? '' : 'Informe o WhatsApp com DDD, por exemplo (88) 99999-9999.';
    },

    msg: function (v) {
      v = v.trim();
      if (!v) return 'Escreva sua mensagem.';
      if (v.length < 10) return 'A mensagem precisa ter pelo menos 10 caracteres.';
      if (v.length > 1000) return 'A mensagem pode ter no máximo 1000 caracteres.';
      return '';
    }
  };

  function erroDe(nome) {
    return document.getElementById('erro-' + nome);
  }

  function mostrarErro(nome, mensagem) {
    var campo = campos[nome];
    var erro = erroDe(nome);
    erro.textContent = mensagem;
    campo.setAttribute('aria-invalid', 'true');
    campo.setAttribute('aria-describedby', erro.id);
    campo.classList.add('campo-erro');
  }

  function limparErro(nome) {
    var campo = campos[nome];
    erroDe(nome).textContent = '';
    campo.removeAttribute('aria-invalid');
    campo.removeAttribute('aria-describedby');
    campo.classList.remove('campo-erro');
  }

  // Valida um campo e mostra/limpa o erro. Devolve true se estiver válido.
  function validar(nome) {
    var mensagem = validadores[nome](campos[nome].value);
    if (mensagem) mostrarErro(nome, mensagem);
    else limparErro(nome);
    return !mensagem;
  }

  form.addEventListener('submit', function (evento) {
    var primeiroInvalido = null;
    ordem.forEach(function (nome) {
      if (!validar(nome) && !primeiroInvalido) primeiroInvalido = campos[nome];
    });
    if (primeiroInvalido) {
      evento.preventDefault();
      primeiroInvalido.focus();
    }
  });

  // Limpa o erro assim que o campo é corrigido.
  ordem.forEach(function (nome) {
    campos[nome].addEventListener('input', function () {
      if (campos[nome].getAttribute('aria-invalid') === 'true' && !validadores[nome](campos[nome].value)) {
        limparErro(nome);
      }
    });
  });
})();