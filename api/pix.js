export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  const { nome, cpf, email, endereco } = req.body;
  const ACCESS_TOKEN =
    process.env.MP_ACCESS_TOKEN ||
    'APP_USR-4027170859611185-121507-260d0caac4dd4b6baac229863591ac52-3923205210';

  const partesNome = (nome || '').trim().split(/\s+/);
  const firstName = partesNome[0] || 'Cliente';
  const lastName = partesNome.slice(1).join(' ') || 'Comprador';
  const cpfLimpo = (cpf || '').replace(/\D/g, '');

  if (cpfLimpo.length !== 11) {
    return res.status(400).json({ error: 'CPF deve conter 11 dígitos.' });
  }

  try {
    const mpResponse = await fetch('https://api.mercadopago.com/v1/payments', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
        'X-Idempotency-Key': `${cpfLimpo}-${Date.now()}`
      },
      body: JSON.stringify({
        transaction_amount: 2.99,
        description: 'Capa De Chuva Com Case De Bolinha',
        payment_method_id: 'pix',
        payer: {
          email: email,
          first_name: firstName,
          last_name: lastName,
          identification: {
            type: 'CPF',
            number: cpfLimpo
          }
        },
        metadata: {
          produto: 'Capa De Chuva Com Case De Bolinha',
          valor: 2.99,
          entrega: 'Todo territorio nacional',
          rastreio: 'Em ate 24h',
          cliente_nome: nome,
          cliente_cpf: cpfLimpo,
          endereco_entrega: `${endereco.rua}, ${endereco.numero} - ${endereco.bairro}, ${endereco.cidade}/${endereco.uf} - CEP: ${endereco.cep}${endereco.complemento ? ` (${endereco.complemento})` : ''}`
        }
      })
    });

    const data = await mpResponse.json();

    if (data.point_of_interaction && data.point_of_interaction.transaction_data) {
      return res.status(200).json({
        id: data.id,
        qr_code: data.point_of_interaction.transaction_data.qr_code,
        qr_code_base64: data.point_of_interaction.transaction_data.qr_code_base64
      });
    } else {
      return res.status(400).json({
        error: data.message || 'Não foi possível gerar o Pix. Verifique os dados.'
      });
    }
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao comunicar com a API do Mercado Pago.' });
  }
}