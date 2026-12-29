/* Demandes que l'assistant traite en mission (plan, vérification en ligne, point sur le projet). */
(function expose(root) {
  const MISSIONS = [
    /(^|[^\p{L}])(pr[ée]pare|fais|propose|[ée]tablis|construis|r[ée]dige|donne)(-moi)?(?![\p{L}])[^.?!\n]{0,30}[^\p{L}](un|le|mon) (plan(?! (tarifaire|du))|planning|r[ée]troplanning)(?![\p{L}])/iu,
    /(plan d[’' ]action|besoin d[’']un plan)/iu,
    /(^|[^\p{L}-])(organise|planifie)(-moi)?(?![\p{L}])[^.?!\n]{0,20}[^\p{L}](ma|mon|mes|la|le|les|cette)(?![\p{L}])/iu,
    /(^|[^\p{L}])(v[ée]rifie|check|verify)(?![\p{L}])[^.?!\n]{0,60}(page|site|web|internet|officiel|en ligne|online|official)/iu,
    /(^|[^\p{L}])(fais (le|un) point|audite|passe en revue)(?![\p{L}])[^.?!\n]{0,40}(projet|document|source)/iu,
    /\b(make|draft) (me )?an? (action )?plan\b/i,
    /(^|[^\p{L}])(cr[ée]e|g[ée]n[èe]re|ajoute|pr[ée]pare|fais|r[ée]dige)(-moi)?(?![\p{L}])[^.?!\n]{0,30}[^\p{L}](t[âa]ches|fichier)(?![\p{L}])/iu,
    /\b(create|generate|add|make|write) (me )?(a |the |some )?(tasks?|file)\b/i,
    /(^|[^\p{L}])(cr[ée]e|ajoute|planifie|programme|r[ée]serve|note|mets)(-moi)?(?![\p{L}])[^.?!\n]{0,60}(rendez[- ]?vous|rdv|r[ée]union|agenda|calendrier)(?![\p{L}])/iu,
    /\b(add|create|schedule|book) [^.?!\n]{0,40}\b(meeting|appointment|event|calendar)\b/i,
    /https:\/\//i
  ];
  const isMission = (text) => MISSIONS.some((pattern) => pattern.test(String(text || '')));
  // Hors projet, une mission n'a de sens que si la demande vise les documents de la personne.
  const aboutDocuments = (text) => /(^|[^\p{L}])((mes|mon|tes|nos|my) (documents?|fichiers?|sources?|projets?|notes?|files?|biblioth[èe]que)|ma biblioth[èe]que)(?![\p{L}])/iu.test(String(text || ''));
  root.DBSAgentIntent = { isMission, aboutDocuments };
})(globalThis);
