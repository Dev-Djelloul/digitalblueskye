// Worker des bancs de recherche seulement : exécuté en préversion chez Cloudflare, jamais déployé.
export default {
  async fetch(request, env) {
    try {
      const { model, input } = await request.json();
      return Response.json(await env.AI.run(model, input));
    } catch (error) {
      return Response.json({ error: error.message }, { status: 500 });
    }
  }
};
