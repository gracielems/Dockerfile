// 14/12/2026: mensagem de contato novo que o WhatsApp não deixou decifrar ("No session record", "Bad MAC"...).
// A Evolution 2.3.7 só escrevia "Message ignored with messageStubParameters" no log e descartava: o robô nunca sabia
// que o cliente tinha escrito (13/12: 2 clientes de anúncio sem resposta). Este patch mantém o descarte, mas antes manda
// um messages.upsert pequeno com "naoAbriu": true (sem o conteúdo, que não existe). O robô espera 60 s (o Baileys ainda
// pede a mensagem de novo ao celular) e, se ela não chegar, avisa a loja.
const fs = require('fs');
const arquivo = process.argv[2];
let js = fs.readFileSync(arquivo, 'utf8');
const rx = /this\.logger\.warn\(`Message ignored with messageStubParameters: \$\{JSON\.stringify\((\w+),null,2\)\}`\);continue\}/;
const achado = js.match(rx);
if (!achado) {
  console.error('patch-evolution-nao-abriu: trecho não encontrado (a Evolution mudou?)');
  process.exit(1);
}
const v = achado[1];
const aviso = `try{${v}?.key?.fromMe||Promise.resolve(this.sendDataWebhook("messages.upsert",{key:${v}.key,` +
  `pushName:${v}.pushName,messageTimestamp:${v}.messageTimestamp,messageStubType:${v}.messageStubType,` +
  `messageStubParameters:${v}.messageStubParameters,naoAbriu:!0})).catch(()=>{})}catch(e_naoAbriu){}`;
js = js.replace(rx, (m) => m.replace(/continue\}$/, `${aviso}continue}`));
fs.writeFileSync(arquivo, js);
console.log('patch-evolution-nao-abriu: aplicado');
