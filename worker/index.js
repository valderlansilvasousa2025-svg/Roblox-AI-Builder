const ALLOWED_ORIGIN = "https://valderlansilvasousa2025-svg.github.io";

function cors(origin) {
  const allowed = origin === ALLOWED_ORIGIN ? origin : ALLOWED_ORIGIN;
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = cors(origin);
    if (request.method === "OPTIONS") return new Response(null, { headers });
    const url = new URL(request.url);
    if (url.pathname !== "/api/ai/plan") return Response.json({ error: "Not found" }, { status: 404, headers });
    if (request.method !== "POST") return Response.json({ error: "Use POST" }, { status: 405, headers });
    if (!env.OPENAI_API_KEY) return Response.json({ error: "Backend ainda não configurado: falta o secret OPENAI_API_KEY." }, { status: 503, headers });
    if (origin && origin !== ALLOWED_ORIGIN) return Response.json({ error: "Origin não autorizado." }, { status: 403, headers });

    let body;
    try { body = await request.json(); } catch { return Response.json({ error: "JSON inválido." }, { status: 400, headers }); }
    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
    if (prompt.length < 8 || prompt.length > 5000) return Response.json({ error: "Descreva o jogo (8 a 5000 caracteres)." }, { status: 400, headers });

    const system = [
      "Você é um arquiteto e programador experiente de jogos Roblox, especializado em experiências mobile.",
      "Transforme a descrição do usuário em um plano implementável de jogo Roblox.",
      "Responda em português do Brasil, com etapas concretas, arquitetura de pastas Roblox e scripts Luau completos quando solicitados.",
      "Priorize segurança: validação no servidor, RemoteEvents limitados, DataStore no servidor e controles touch.",
      "Não afirme que publicou, criou arquivos dentro da conta Roblox ou testou no Roblox Studio.",
      "Não peça senha, cookie, token de sessão ou código de autenticação do Roblox.",
      "Seja honesto sobre o que depende de Roblox Studio, Open Cloud, permissões ou configuração externa."
    ].join(" ");

    try {
      const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Authorization": "Bearer " + env.OPENAI_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: env.OPENAI_MODEL || "gpt-4.1-mini",
          messages: [{ role: "system", content: system }, { role: "user", content: prompt }],
          temperature: 0.4
        })
      });
      const data = await upstream.json();
      if (!upstream.ok) return Response.json({ error: data.error?.message || "Falha no provedor de IA." }, { status: 502, headers });
      const result = data.choices?.[0]?.message?.content;
      if (!result) return Response.json({ error: "A IA não retornou conteúdo." }, { status: 502, headers });
      return Response.json({ result }, { headers });
    } catch {
      return Response.json({ error: "Não foi possível conectar ao serviço de IA." }, { status: 502, headers });
    }
  }
};