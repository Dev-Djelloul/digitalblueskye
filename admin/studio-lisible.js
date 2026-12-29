// Traduit les codes techniques du Studio en français clair, sans les faire disparaître.
(() => {
  // [libellé, ton] ; ton : ok, info, warn, error.
  const EVENTS = {
    user_message: ['Message reçu', 'info'],
    assistant_response: ['Réponse de l’assistant envoyée', 'ok'],
    openrouter_request: ['Question transmise au modèle', 'info'],
    openrouter_response: ['Réponse reçue du modèle', 'ok'],
    openrouter_error: ['Le modèle a renvoyé une erreur', 'error'],
    openrouter_model_attempt: ['Essai d’un modèle', 'info'],
    openrouter_model_success: ['Le modèle a répondu', 'ok'],
    openrouter_model_failed: ['Le modèle n’a pas répondu', 'error'],
    openrouter_rate_limit: ['Trop de demandes chez OpenRouter', 'warn'],
    openrouter_credit_limit: ['Crédits OpenRouter insuffisants', 'warn'],
    openrouter_retry_reduced_tokens: ['Nouvel essai avec une réponse plus courte', 'warn'],
    openrouter_all_models_failed: ['Aucun modèle n’a répondu', 'error'],
    cloudflare_ai_attempt: ['Essai du modèle de secours', 'info'],
    cloudflare_ai_success: ['Le modèle de secours a répondu', 'ok'],
    cloudflare_ai_failed: ['Le modèle de secours a échoué', 'error'],
    provider_fallback_used: ['Passage au fournisseur de secours', 'warn'],
    fallback_used: ['Solution de repli utilisée', 'warn'],
    stream_fallback_to_json: ['Réponse envoyée d’un bloc', 'warn'],
    api_error: ['Erreur du serveur', 'error'],
    worker_error: ['Erreur du serveur', 'error'],
    frontend_error: ['Erreur dans le navigateur', 'error'],
    completion_truncated: ['Réponse coupée en cours de route', 'warn'],
    completion_continued: ['Réponse coupée puis terminée', 'ok'],
    completion_continuation_failed: ['Impossible de terminer la réponse', 'error'],
    completion_structure_closed: ['Mise en forme réparée', 'ok'],
    web_search_requested: ['Recherche web demandée', 'info'],
    web_search_success: ['Recherche web réussie', 'ok'],
    web_search_error: ['La recherche web a échoué', 'error'],
    web_search_skipped: ['Recherche web jugée inutile', 'info'],
    web_search_cached: ['Résultat web déjà connu, réutilisé', 'ok'],
    web_search_deduplicated: ['Recherche web en double évitée', 'ok'],
    rag_query: ['Recherche dans les documents', 'info'],
    rag_match: ['Passage trouvé dans les documents', 'ok'],
    rag_no_match: ['Rien trouvé dans les documents', 'warn'],
    document_uploaded: ['Document ajouté', 'info'],
    document_indexed: ['Document prêt à être consulté', 'ok'],
    document_index_failed: ['Le document n’a pas pu être préparé', 'error'],
    knowledge_inventory_used: ['Liste des documents consultée', 'info'],
    knowledge_orchestrator_used: ['Sources de connaissance choisies', 'info'],
    knowledge_orchestrator_error: ['Erreur dans le choix des sources', 'error'],
    export_requested: ['Export demandé', 'info'],
    export_completed: ['Export terminé', 'ok'],
    export_downloaded: ['Export téléchargé', 'ok'],
    export_failed: ['L’export a échoué', 'error'],
    capability_detected: ['Besoin identifié', 'info'],
    capability_plan_created: ['Capacités nécessaires listées', 'info'],
    capability_pipeline_built: ['Enchaînement des étapes prêt', 'info'],
    capability_error: ['Erreur d’analyse du besoin', 'error'],
    source_plan_created: ['Sources à consulter choisies', 'info'],
    source_policy_built: ['Règles sur les sources fixées', 'info'],
    source_evidence_detected: ['Preuve trouvée pour répondre', 'ok'],
    source_evidence_missing: ['Preuve manquante pour répondre', 'warn'],
    source_clarification_required: ['Précision demandée à la personne', 'warn'],
    source_rag_forced: ['Consultation des documents imposée', 'info'],
    source_web_forced: ['Recherche web imposée', 'info'],
    source_planner_error: ['Erreur dans le choix des sources', 'error'],
    execution_intent_built: ['Intention de la demande comprise', 'info'],
    execution_policy_built: ['Manière de répondre fixée', 'info'],
    execution_plan_resolved: ['Plan de réponse arrêté', 'info'],
    execution_plan_applied: ['Plan de réponse appliqué', 'ok'],
    execution_planner_error: ['Erreur de planification', 'error'],
    tool_needs_detected: ['Outils nécessaires repérés', 'info'],
    tool_policy_built: ['Règles sur les outils fixées', 'info'],
    tool_plan_created: ['Outils choisis', 'info'],
    tool_planner_error: ['Erreur dans le choix des outils', 'error'],
    prompt_intent_detected: ['Type de demande reconnu', 'info'],
    prompt_profile_used: ['Profil de consignes choisi', 'info'],
    prompt_capabilities_planned: ['Consignes préparées', 'info'],
    prompt_orchestrator_error: ['Erreur dans les consignes', 'error'],
    query_planner_shadow_compared: ['Contrôle silencieux de la planification', 'info'],
    query_planner_shadow_divergence: ['Le contrôle silencieux diverge', 'warn'],
    query_planner_shadow_error: ['Le contrôle silencieux a échoué', 'error'],
    response_quality_analyzed: ['Qualité de la réponse vérifiée', 'info'],
    response_quality_final_sent: ['Réponse vérifiée envoyée', 'ok'],
    response_quality_improve_requested: ['Amélioration de la réponse demandée', 'info'],
    response_quality_improved: ['Réponse améliorée', 'ok'],
    response_quality_improve_failed: ['L’amélioration a échoué', 'error'],
    response_quality_repaired: ['Réponse réparée', 'ok'],
    response_quality_retry: ['Réponse réécrite', 'warn'],
    response_quality_retry_failed: ['La réécriture a échoué', 'error'],
    compare_models_used: ['Comparaison de modèles', 'info']
  };
  const VALUES = {
    not_needed: 'pas nécessaire', balanced: 'équilibré', internal_knowledge: 'connaissances internes',
    answer_normally: 'répondre normalement', cite_if_available: 'citer les sources si possible'
  };

  const event = (code) => (EVENTS[code] ? { code, label: EVENTS[code][0], tone: EVENTS[code][1] } : null);
  const value = (code) => VALUES[code] || null;

  // « code » ou « code — valeur », tel qu'affiché dans les journaux.
  const line = (text) => {
    const match = /^([a-z]+(?:_[a-z0-9]+)+)(?: — ([\s\S]*))?$/.exec(String(text || '').trim());
    const known = match && event(match[1]);
    return known ? { ...known, detail: match[2] ? value(match[2]) || match[2] : '' } : null;
  };

  // p_refonte-digital-blue-skye_1vhmg -> « refonte digital blue skye ».
  const project = (id) => String(id || '').replace(/^p_/, '').replace(/_[a-z0-9]{4,6}$/, '').replace(/[-_]+/g, ' ');

  // Jour de Paris, compté depuis le 1er janvier 1970 ; la base écrit l'heure universelle, parfois sans « Z ».
  const PARIS = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' });
  const dayNumber = (value) => {
    const date = new Date(/^\d{4}-\d\d-\d\d \d\d:\d\d/.test(value) ? `${value.replace(' ', 'T')}Z` : value);
    return Number.isNaN(date.getTime()) ? NaN : Date.parse(PARIS.format(date)) / 86400000;
  };

  // Nombre d'éléments par jour sur les `days` derniers jours connus.
  const dailyCounts = (dates, days = 14) => {
    const stamps = dates.map(dayNumber).filter(Number.isFinite);
    if (!stamps.length) return [];
    const last = Math.max(...stamps);
    const counts = new Array(days).fill(0);
    stamps.forEach((stamp) => {
      const index = days - 1 - (last - stamp);
      if (index >= 0) counts[index] += 1;
    });
    return counts;
  };

  // Points d'une mini-courbe 120 × 28 ; vide s'il n'y a rien à tracer.
  const spark = (values) => {
    if (values.length < 2 || !values.some(Boolean)) return '';
    const max = Math.max(...values);
    const min = Math.min(...values);
    return values.map((v, i) => {
      const x = 2 + (i * 116) / (values.length - 1);
      const y = max === min ? 14 : 25 - ((v - min) / (max - min)) * 22;
      return `${Math.round(x * 10) / 10},${Math.round(y * 10) / 10}`;
    }).join(' ');
  };

  // Calendrier d'activité sur 53 semaines, du dimanche au samedi.
  const calendar = (rows, now = new Date()) => {
    const DAY = 86400000;
    const byDay = new Map((rows || []).map((row) => [row.date, Number(row.total ??
      ((row.messages || 0) + (row.responses || 0) + (row.web_searches || 0) + (row.rag_queries || 0)))]));
    const today = dayNumber(now);
    const start = today - new Date(today * DAY).getUTCDay() - 52 * 7;
    const max = Math.max(1, ...byDay.values());
    const weeks = [];
    const months = [];
    let total = 0;
    for (let day = start; day <= today; day += 1) {
      const date = new Date(day * DAY).toISOString().slice(0, 10);
      const count = byDay.get(date) || 0;
      if ((day - start) % 7 === 0) weeks.push([]);
      if (date.endsWith('-01')) months.push({ week: weeks.length - 1, month: Number(date.slice(5, 7)) - 1 });
      total += count;
      // Échelle en racine carrée : un jour exceptionnel n'efface pas les autres.
      weeks[weeks.length - 1].push({ date, count, level: count ? Math.max(1, Math.ceil(Math.sqrt(count / max) * 4)) : 0 });
    }
    return { weeks, months, total };
  };

  globalThis.DBSStudio = { event, value, line, project, dayNumber, dailyCounts, spark, calendar };
})();
