/* js/voice.js — Ditado por voz inteligente (Resolve Nubank e Categoria) */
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
      document.getElementById('nm').value = '';
      document.getElementById('vl').value = '';
      document.getElementById('ct').value = ''; 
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
    if (event.error === 'not-allowed') alert('Permita o acesso ao microfone nas configurações do seu navegador.');
    isRecording = false;
    btnMic.classList.remove('recording');
  };

  recognition.onresult = (event) => {
    const text = event.results[0][0].transcript;
    if (!text) return;

    let textoLimpo = text.toLowerCase(); // Tudo minúsculo para facilitar a busca

    // 1. EXTRAI O VALOR
    let valor = "";
    const matchValor = textoLimpo.match(/(\d+(?:[.,]\d{1,2})?)/);
    if (matchValor) {
      valor = matchValor[1];
      textoLimpo = textoLimpo.replace(matchValor[0], ''); // Remove o número
    }

    // 2. EXTRAI O CARTÃO (Com tratamento para erros de voz)
    let cardId = "";
    if (window.S && window.S.cards) {
      for (let c of window.S.cards) {
        const cardName = c.name.toLowerCase();
        // Se o usuário falou o nome exato OU se o celular entendeu "no banco" (erro comum do Nubank)
        if (textoLimpo.includes(cardName) || 
           (cardName.includes('nubank') && textoLimpo.includes('no banco')) ||
           (cardName.includes('nubank') && textoLimpo.includes('nu bank'))) {
          
          cardId = c.id;
          // Remove o nome do cartão da frase
          textoLimpo = textoLimpo.replace(new RegExp(cardName, 'g'), '');
          textoLimpo = textoLimpo.replace(/(no banco|nu bank|cartão|card)/g, '');
          break;
        }
      }
    }

    // 3. LIMPA O NOME (Remove "no valor de", "reais", etc)
    let nome = textoLimpo
      .replace(/(no valor de|valor|por|reais|real|r\$|de|com)/g, '')
      .replace(/\s+/g, ' ') // Remove espaços duplos
      .trim();
      
    if (nome.length > 0) nome = nome.charAt(0).toUpperCase() + nome.slice(1);

    // 4. PREENCHE OS CAMPOS E AVISA O SEU SISTEMA
    const nmInput = document.getElementById('nm');
    const vlInput = document.getElementById('vl');
    const cdSelect = document.getElementById('cd');

    if (nmInput && nome) {
      nmInput.value = nome;
      // Força o seu sistema a rodar a categorização automática e validação
      nmInput.dispatchEvent(new Event('input', { bubbles: true }));
      nmInput.dispatchEvent(new Event('change', { bubbles: true }));
    }
    
    if (vlInput && valor) {
      vlInput.value = valor.replace('.', ',');
      vlInput.dispatchEvent(new Event('input', { bubbles: true }));
      vlInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    if (cdSelect && cardId) {
      cdSelect.value = cardId;
      cdSelect.dispatchEvent(new Event('change', { bubbles: true }));
    }

    if (nmInput) nmInput.focus();
  };
});
