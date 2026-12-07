const express = require('express');
const cors = require('cors');
const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const app = express();
app.use(express.static(__dirname));
app.use(cors());
app.use(express.json());

async function crearSubBot(numero) {
  const { state, saveCreds } = await useMultiFileAuthState('./sesiones/' + numero);
  const sock = makeWASocket({ auth: state, printQRInTerminal: false });
  sock.ev.on('creds.update', saveCreds);
  if (!sock.authState.creds.registered) {
    const codigo = await sock.requestPairingCode(numero);
    return codigo;
  }
  return 'YA VINCULADO';
}

app.post('/generar', async (req, res) => {
  try {
    const numero = String(req.body.numero).replace(/[^0-9]/g, '');
    const codigo = await crearSubBot(numero);
    res.json({ codigo });
  } catch (e) {
    res.json({ error: 'Intenta de nuevo' });
  }
});

app.listen(3000, () => console.log('Servidor en 3000'));
