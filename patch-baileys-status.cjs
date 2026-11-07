// Correção do Baileys 7.0.0-rc.9 (o que vem na Evolution 2.3.7) para as quedas de 50 em 50 minutos.
//
// Problema (WhiskeySockets/Baileys#2858, evolution-api#2778): o WhatsApp passou a mandar para os aparelhos
// conectados um aviso <status> que o Baileys nunca confirma. Uns 50 minutos depois o servidor derruba a conexão
// com <stream:error><ack class="status"/></stream:error>; a Evolution reconecta, o mesmo aviso chega de novo sem
// confirmação, e às vezes a conexão volta "surda" (diz "open", mas não recebe mais nenhuma mensagem).
//
// Correção: confirmar (ack, sem código de erro) todo <status>, como o Baileys já faz com as outras mensagens.
// O script só muda o arquivo se a versão e o trecho do código forem exatamente os esperados; senão o build FALHA
// e o Render mantém a versão que já está no ar.
const fs = require('fs');
const path = require('path');

const arquivo = process.argv[2];
const pacote = path.join(path.dirname(arquivo), '..', '..', 'package.json');
const versao = JSON.parse(fs.readFileSync(pacote, 'utf8')).version;
if (versao !== '7.0.0-rc.9') {
    console.error(`Baileys ${versao}: a correção foi feita para a 7.0.0-rc.9. Confira antes de publicar.`);
    process.exit(1);
}
let codigo = fs.readFileSync(arquivo, 'utf8');
const MARCA = "ws.on('CB:status'";
if (codigo.includes(MARCA)) {
    console.log('Correção do <status> já estava aplicada.');
    process.exit(0);
}
const ANCORA = "    ws.on('CB:ack,class:message', (node) => {";
const vezes = codigo.split(ANCORA).length - 1;
if (vezes !== 1 || !codigo.includes('const sendMessageAck = async') || !codigo.includes('onUnexpectedError')) {
    console.error(`Trecho esperado não encontrado (achei ${vezes} vez(es)). Nada foi mudado.`);
    process.exit(1);
}
const NOVO = [
    "    // Jubileu (07/11/2026): confirma o <status> que o WhatsApp manda; sem isso ele derruba a conexão a cada ~50 min",
    "    ws.on('CB:status', (node) => {",
    "        sendMessageAck(node).catch(error => onUnexpectedError(error, 'acking status stanza'));",
    "    });",
    "",
].join('\n');
codigo = codigo.replace(ANCORA, NOVO + ANCORA);
fs.writeFileSync(arquivo, codigo);
console.log('Correção do <status> aplicada em', arquivo);
