/* Sauvegarde et restauration des données de l'assistant gardées dans ce navigateur (Données locales). */
(function expose(root) {
  const SCHEMA = 'digitalblueskye-ai-assistant-backup';
  const KEYS = {
    sessions: 'ai_assistant_conversations_v1',
    projects: 'ai_assistant_projects_v1',
    settings: 'ai_assistant_settings_v3',
    library: 'ai_assistant_knowledge_library_v1'
  };
  // Ce que la synchronisation croit déjà connu du serveur : sans cet oubli, elle effacerait un élément restauré.
  const SYNCED = ['ai_assistant_conversations_known_v1', 'ai_assistant_projects_known_v1', 'ai_assistant_documents_known_v1'];

  // Même portée par compte que l'assistant (ai-assistant.js, currentStorageScope).
  const scopeOf = (user) => {
    const identity = String(user?.id || user?.email || '').trim().toLowerCase();
    return identity ? identity.replace(/[^a-z0-9@._-]+/g, '_') : 'anonymous';
  };

  function build(storage, scope) {
    const bundle = { schema: SCHEMA, version: 1, exportedAt: new Date().toISOString() };
    Object.entries(KEYS).forEach(([part, key]) => {
      try { bundle[part] = JSON.parse(storage.getItem(`${key}::${scope}`)) || {}; } catch (_) { bundle[part] = {}; }
    });
    return bundle;
  }

  const isValid = (bundle) => Boolean(bundle && bundle.schema === SCHEMA
    && Array.isArray(bundle.sessions?.sessions) && Array.isArray(bundle.projects?.projects)
    && bundle.settings && typeof bundle.settings === 'object');

  // Les anciennes sauvegardes n'ont pas de bibliothèque : celle en place est alors gardée.
  function restore(storage, scope, bundle) {
    if (!isValid(bundle)) return false;
    Object.entries(KEYS).forEach(([part, key]) => {
      if (bundle[part] && Object.keys(bundle[part]).length) storage.setItem(`${key}::${scope}`, JSON.stringify(bundle[part]));
    });
    SYNCED.forEach((key) => storage.removeItem(`${key}::${scope}`));
    return true;
  }

  root.DBSBackup = { build, restore, isValid, scopeOf };
})(globalThis);
