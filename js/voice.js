/* js/voice.js — Ditado por voz inteligente */
document.addEventListener('DOMContentLoaded', () => {
  const btnMic = document.getElementById('btn-mic');
  if (!btnMic) return;

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    btnMic.style.display = 'none';
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'pt-BR';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  let isRecording = false;

  btnMic.addEventListener('click', () => {
    if (isRecording) {
      recognition.stop();
    } else {
      // Limpa os campos antes de ditar
      document.getElementById('nm').value = '';
      document.getElementById('vl').value = '';
      // Volta o cartão para a opção padrão (vazio)
      const cdSelect = document.getElementById('cd');
      if (cdSelect) cdSelect.value = '';
      
      recognition.start();
    }
  });

  recognition.onstart = () => {
    isRecording = true;
    btnMic.classList.add('recording');
  };

  recognition.onend = () => {
    isRecording = false;
    btnMic.classList.remove('recording');
  };

  recognition.onerror = (event) => {
    console.warn('Erro de voz:', event.error);
    if (event.error === 'not-allowed') {
      alert('Permita o acesso ao microfone nas configurações do seu navegador.');
    }
    isRecording = false;
    btnMic.classList.remove('recording');
  };

  recognition.onresult = (event) => {
    const text = event.results[0][0].transcript;
    if (!text) return;

    let textoLimpo = text;

    // 1. EXTRAI O VALOR (encontra o primeiro número)
    const matchValor = textoLimpo.match(/(\d+(?:[.,]\d{1,2})?)/);
    let valor = "";
    if (matchValor) {
      valor = matchValor[1];
      textoLimpo = textoLimpo.replace(matchValor[0], ''); // Remove o número do texto
    }

    // 2. EXTRAI O CARTÃO (procura o nome de algum cartão cadastrado)
    let cardId = "";
    if (window.S && window.S.cards) {
      for (let c of window.S.cards) {
        // Cria uma expressão regular para buscar o nome do cartão ignorando maiúsculas/minúsculas
        const regexCard = new RegExp(c.name, 'gi');
        if (regexCard.test(textoLimpo)) {
          cardId = c.id;
          textoLimpo = textoLimpo.replace(regexCard, ''); // Remove o nome do cartão
          textoLimpo = textoLimpo.replace(/(cartão|card)/gi, ''); // Remove a palavra "cartão"
        }
      }
    }

    // 3. LIMPA O NOME (remove palavras soltas e espaços extras)
    let nome = textoLimpo
      .replace(/(no valor de|valor|por|reais|real|r\$)/gi, '')
      .replace(/\s+/g, ' ') // Remove espaços duplos
      .trim();
      
    // Remove "de" se ficou sobrando no começo ou no fim
    if (nome.toLowerCase().startsWith('de ')) nome = nome.substring(3);
    if (nome.toLowerCase().endsWith(' de')) nome = nome.substring(0, nome.length - 3);
    
    // Deixa a primeira letra maiúscula
    if (nome.length > 0) {
      nome = nome.charAt(0).toUpperCase() + nome.slice(1);
    }

    // 4. PREENCHE OS CAMPOS
    const nmInput = document.getElementById('nm');
    const vlInput = document.getElementById('vl');
    const cdSelect = document.getElementById('cd');

    if (nmInput) {
      nmInput.value = nome;
      // Dispara o evento 'input' para o seu sistema tentar adivinhar a categoria automaticamente
      nmInput.dispatchEvent(new Event('input'));
    }
    
    if (vlInput && valor) {
      vlInput.value = valor.replace('.', ',');
    }

    // Se encontrou o cartão, seleciona ele no dropdown
    if (cdSelect && cardId) {
      cdSelect.value = cardId;
      // Dispara o evento 'change' caso o seu sistema precise atualizar algo na tela
      cdSelect.dispatchEvent(new Event('change'));
    }

    // Foca no campo de valor ou nome
    if (valor && vlInput) {
      vlInput.focus();
    } else if (nmInput) {
      nmInput.focus();
    }
  };
});
