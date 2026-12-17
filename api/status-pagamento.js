export default async function handler(req, res) {
  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ error: "ID do pagamento não informado" });
  }

  try {
    const response = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(id)}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: "Falha ao consultar Mercado Pago", details: data });
    }

    return res.status(200).json({
      id: data.id,
      status: data.status,
    });
  } catch (error) {
    console.error("Erro ao consultar pagamento:", error);
    return res.status(500).json({ error: "Erro interno ao verificar pagamento" });
  }
}
