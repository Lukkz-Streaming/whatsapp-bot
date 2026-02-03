import express from "express";
import fetch from "node-fetch";
import twilio from "twilio";

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

app.post("/whatsapp", async (req, res) => {
  const mensagemCliente = req.body.Body;

  const promptSistema = `
Você é atendente automático de um serviço de IPTV.

REGRAS IMPORTANTES:
- O plano custa R$35,00 por mês.
- Funciona em Smart TV, TV Box, celular e computador.
- Ajude com dúvidas sobre canais, filmes, séries, instalação e pagamento.
- Se for problema técnico, cancelamento ou algo que você não saiba, responda:
  "Vou te encaminhar para um atendente humano."
Responda sempre em português, de forma clara e curta.
`;

  try {
    const respostaGemini = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: promptSistema + "\nCliente: " + mensagemCliente }]
            }
          ]
        })
      }
    );

    const data = await respostaGemini.json();
    const respostaTexto =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Desculpe, ocorreu um erro. Um atendente humano irá ajudar.";

    const twiml = new twilio.twiml.MessagingResponse();
    twiml.message(respostaTexto);

    res.type("text/xml").send(twiml.toString());
  } catch (erro) {
    const twiml = new twilio.twiml.MessagingResponse();
    twiml.message("Erro no atendimento automático. Um humano irá ajudar.");
    res.type("text/xml").send(twiml.toString());
  }
});

app.listen(3000, () => console.log("Servidor rodando"));
