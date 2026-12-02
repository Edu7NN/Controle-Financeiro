/* js/voice.js — Ditado por voz para o modal de novo gasto */
document.addEventListener('DOMContentLoaded', () => {
  const btnMic = document.getElementById('btn-mic');
  if (!btnMic) return;

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    // Se o navegador não suportar (ex: Firefox), esconde o botão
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

    // 1. Extrai o valor (pega o primeiro número encontrado)
    const numMatch = text.match(/(\d+(?:[.,]\d{1,2})?)/);
    let valor = '';
    let nome = text;

    if (numMatch) {
      valor = numMatch[1];
      // 2. Remove o número e as palavras "reais", "real", "r$" do nome
      nome = text.replace(numMatch[0], '').replace(/(reais|real|r\$)/gi, '').trim();
    }

    // Preenche os campos
    const nmInput = document.getElementById('nm');
    const vlInput = document.getElementById('vl');

    if (nmInput) {
      // Deixa a primeira letra maiúscula
      nmInput.value = nome.charAt(0).toUpperCase() + nome.slice(1);
    }
    
    if (vlInput && valor) {
      vlInput.value = valor.replace('.', ',');
      // Se achou o valor, foca nele. Senão, foca no nome.
      vlInput.focus(); 
    } else if (nmInput) {
      nmInput.focus();
    }
  };
});
