/* js/import.js — Importação de extrato via IA */
document.addEventListener('DOMContentLoaded', () => {
  const btnImport = document.getElementById('btn-import');
  const fileInput = document.getElementById('file-import');

  if (!btnImport || !fileInput) return;

  btnImport.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // 1. Mostra o loading
    const originalText = btnImport.innerHTML;
    btnImport.innerHTML = 'Lendo extrato com IA... ⏳';
    btnImport.disabled = true;
    fileInput.value = '';

    try {
      // 2. Converte para Base64
      const base64 = await toBase64(file);
      const mimeType = file.type || 'application/pdf';

      // 3. Chama a Edge Function
      const res = await window.IA.call({
        mode: "import",
        fileData: base64,
        mimeType: mimeType
      });

      if (!res.transacoes || !Array.isArray(res.transacoes)) {
        throw new Error("A IA não conseguiu encontrar transações neste arquivo.");
      }

      // 4. Insere os gastos no sistema
      let count = 0;
      const mesAtual = typeof mesExibido === 'function' ? mesExibido() : todayKey();

      res.transacoes.forEach(t => {
        // Garante que veio valor e nome
        if (!t.valor || !t.nome) return;

        // Cria o objeto do gasto no formato do seu sistema
        const novoGasto = {
          id: String(Date.now()) + Math.floor(Math.random() * 1000) + count,
          name: String(t.nome).substring(0, 50), // Limita o nome
          val: Number(t.valor),
          cat: CATS.includes(t.categoria) ? t.categoria : 'Outros',
          rec: false,
          n: 1,
          st: mesAtual, // Assume o mês atual se a data falhar
          k: 1,
          who: "",
          card: ""
        };

        // Tenta ajustar a data se a IA retornou (formato AAAA-MM)
        if (t.data && /^\d{4}-\d{2}/.test(t.data)) {
          novoGasto.st = t.data.substring(0, 7);
        }

        window.S.items.push(novoGasto);
        count++;
      });

      // 5. Salva e atualiza a tela
      save();
      render();
      
      alert(`Sucesso! ${count} gastos foram importados.`);
      
    } catch (error) {
      console.error(error);
      alert('Erro ao importar: ' + error.message);
    } finally {
      btnImport.innerHTML = originalText;
      btnImport.disabled = false;
    }
  });

  // Função auxiliar para ler o arquivo
  function toBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = error => reject(error);
    });
  }
});
