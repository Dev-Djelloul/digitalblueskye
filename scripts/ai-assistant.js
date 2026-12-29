   document.addEventListener('DOMContentLoaded', function () {
  function normalizeLanguage(value) {
    if (!value) return '';
    return value.toString().trim().toLowerCase().split(/[-_]/)[0] || '';
  }

  function getCookie(name) {
    const cookieString = `; ${document.cookie}`;
    const parts = cookieString.split(`; ${name}=`);
    if (parts.length === 2) return decodeURIComponent(parts.pop().split(';').shift());
    return '';
  }

  function getPreferredLanguage() {
    return normalizeLanguage(localStorage.getItem('language'))
      || normalizeLanguage(getCookie('language'))
      || normalizeLanguage(document.documentElement.lang)
      || 'fr';
  }

  function resolveAssistantTimezone() {
    const candidate = assistantSettingsState?.profile?.timezone;
    if (!candidate) return 'Europe/Paris';
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: candidate });
      return candidate;
    } catch (error) {
      return 'Europe/Paris';
    }
  }

  function getAssistantCurrentDateContext() {
    const now = new Date();
    const isoDate = now.toISOString().slice(0, 10);
    const timezone = resolveAssistantTimezone();
    const formatter = new Intl.DateTimeFormat(currentLanguage === 'en' ? 'en-US' : 'fr-FR', {
      dateStyle: 'full',
      timeZone: timezone
    });
    return {
      isoDate,
      localeDate: formatter.format(now),
      timezone
    };
  }

  function getI18n(lang) {
    if (lang === 'en') {
      return {
        inputPlaceholder: 'Ask your question...',
        send: 'Send',
        voiceSelectLabel: 'Voice',
        voiceSelectAuto: 'Auto voice',
        attach: 'Add',
        attachMenu: 'Attachment options',
        attachFiles: 'Files',
        attachDrive: 'Google Drive',
        driveNotConfigured: 'Google Drive is not configured yet.',
        driveAuthFailed: 'Google Drive authentication failed.',
        drivePickerFailed: 'Unable to open Google Drive picker.',
        driveDownloadFailed: 'Unable to import file from Google Drive:',
        historyLabel: 'Conversations',
        historyToggle: 'Show sidebar',
        searchConversations: 'Search',
        newChat: 'New conversation',
        projects: 'Projects',
        createProject: 'Create a project',
        noProjectsYet: 'No projects yet.',
        recentDiscussions: 'Recent discussions',
        settings: 'Settings access',
        library: 'Library',
        libraryLocal: 'Local library',
        libraryImporting: 'Indexing document library...',
        libraryReady: 'Document(s) indexed in the local library:',
        libraryEmpty: '',
        libraryClear: 'Clear',
        libraryClearTitle: 'Clear local library',
        libraryImportFailed: 'Unable to index document:',
        libraryContextUsed: 'Local library context used',
        libraryMediaTitle: 'Library',
        libraryImportAction: 'Import media',
        libraryEmptyView: 'Choose a local file to add it to the library.',
        libraryImportErrorView: 'Import failed. Try another file or check the console diagnostics.',
        libraryLayoutGrid: 'Grid',
        libraryLayoutList: 'List',
        libraryShowInChat: 'Show in chat',
        libraryShownInChat: 'Displayed from the library',
        libraryShare: 'Share',
        libraryDownload: 'Download',
        libraryCopy: 'Copy',
        libraryCopied: 'Copied',
        libraryCopyFailed: 'Unable to copy this media.',
        libraryDelete: 'Remove from library',
        libraryDeleted: 'Content removed from the library.',
        libraryPreviewClose: 'Close preview',
        sourceDocumentUnavailable: 'Document unavailable in this browser',
        discussions: 'Discussions',
        noMatchingDiscussions: 'No conversation found.',
        moreOptions: 'More options',
        resizeSidebar: 'Resize sidebar',
        projectSourcesLabel: 'Project sources',
        projectExportLabel: 'Export project',
        settingsPanelLabel: 'Digital Blue Skye AI settings',
        renameDiscussion: 'Rename conversation',
        renameDiscussionPrompt: 'Conversation name',
        exportDiscussion: 'Export conversation',
        deleteDiscussion: 'Delete conversation',
        exportChat: 'Export conversation',
        exportChatEmpty: 'No conversation to export yet.',
        deleteChat: 'Delete',
        sessionDefault: 'New conversation',
        selectedFiles: 'Selected files:',
        fileLimitReached: 'Attachment limit reached: maximum 15 files.',
        fileLimitPartial: 'Only the first available slots were added. Maximum: 15 files.',
        fileReady: 'Files are ready for analysis:',
        fileUnsupported: 'Unsupported file type:',
        fileReadFailed: 'Unable to read file:',
        imageReady: 'Image ready for visual analysis:',
        imageReadFailed: 'Unable to prepare image for visual analysis:',
        pdfLoading: 'Reading PDF content...',
        pdfNoText: 'No readable text found in PDF:',
        pdfReadFailed: 'Unable to read PDF:',
        docxLoading: 'Reading Word document...',
        docxNoText: 'No readable text found in Word document:',
        docxReadFailed: 'Unable to read Word document:',
        excelLoading: 'Reading Excel file...',
        excelNoText: 'No readable content found in Excel file:',
        excelReadFailed: 'Unable to read Excel file:',
        ocrLoading: 'Reading image text (OCR)...',
        ocrNoText: 'No readable text found in image:',
        ocrUnavailable: 'OCR unavailable in this browser/session.',
        sendWithoutTextWithFiles: 'Please analyze the attached files.',
        stop: 'Stop',
        stopRequest: 'Stop current request',
        requestStopped: 'Request stopped.',
        copy: 'Copy',
        copied: 'Copied',
        scrollBottom: 'Go to latest message',
        exportDocument: 'Export document',
        regenerate: 'Regenerate',
        regenerateTitle: 'Regenerate this answer',
        regenerateWithFilesUnavailable: 'Cannot regenerate: the previous answer relied on attached files. Send the message again with the files.',
        downloadMd: 'Download Markdown',
        downloadHtml: 'Download HTML',
        downloadPdf: 'Prepare PDF',
        downloadDocx: 'Download Word document',
        expand: 'Expand',
        collapse: 'Collapse',
        maximizeTitle: 'Expand assistant',
        restoreTitle: 'Restore assistant',
        reduceTitle: 'Minimize to the side',
        reduceRestoreTitle: 'Reopen assistant',
        micOn: 'Enable microphone',
        micOff: 'Stop microphone',
        ttsOn: 'Voice playback enabled',
        ttsOff: 'Voice playback disabled',
        speechUnsupported: 'Voice dictation is not available on this browser',
        loading: '...',
        thinking: 'Thinking',
        tableStreamingPlaceholder: 'Generating the table…',
        reasoningStart: 'Reading your request',
        reasoningAnalyzing: 'Analyzing intent',
        reasoningRagChecking: 'Checking project documents',
        reasoningRagFound: 'Found relevant sources',
        reasoningRagNone: 'No matching project source',
        reasoningWebSearching: 'Searching the web',
        reasoningWebFound: 'Reviewing search results',
        reasoningComposing: 'Composing the answer',
        reasoningStillWorking: 'Still working on it',
        reasoningFinalizing: 'Finalizing the response',
        rateLimitError: 'The AI provider is temporarily saturated. Please try again in a few moments.',
        hourlyRateLimitError: "You've reached the hourly message limit for your account. Please try again after the top of the next hour — check the [AI usage](/profile.html#usage) tab in your profile for details.",
        friendlyApiError: 'I hit a temporary issue. Please try again in a few seconds.',
        openRouterLimited: 'The generation engine is temporarily limited. Sources were retrieved when available, but the full reformulated answer could not be generated.',
        openRouterFallbackTitle: 'Summary from retrieved sources',
        openRouterFallbackKeyPoints: 'Key points',
        openRouterFallbackSources: 'Sources used',
        openRouterFallbackMention: 'Fallback mode without full LLM reformulation.',
        fallbackConnectionError: 'Connection problem',
        assistantDown: 'The assistant is currently unavailable.',
        greeting: 'Hello! How can I help you?',
        webSearch: 'Search the web',
        webSearching: 'Searching...',
        webNoResults: 'No web results found.'
      };
    }
    return {
      inputPlaceholder: 'Posez votre question...',
      send: 'Envoyer',
      voiceSelectLabel: 'Voix',
      voiceSelectAuto: 'Voix auto',
      attach: 'Ajouter',
      attachMenu: "Options d'ajout",
      attachFiles: 'Fichiers',
      attachDrive: 'Google Drive',
      driveNotConfigured: "Google Drive n'est pas encore configuré.",
      driveAuthFailed: "L'authentification Google Drive a échoué.",
      drivePickerFailed: "Impossible d'ouvrir le sélecteur Google Drive.",
      driveDownloadFailed: "Impossible d'importer le fichier Google Drive :",
      historyLabel: 'Conversations',
      historyToggle: 'Afficher la barre latérale',
      searchConversations: 'Rechercher',
      newChat: 'Nouvelle discussion',
      projects: 'Projets',
      createProject: 'Créer un projet',
      noProjectsYet: 'Aucun projet pour le moment.',
      recentDiscussions: 'Discussions récentes',
      settings: 'Accès réglages',
      library: 'Bibliothèque',
      libraryLocal: 'Bibliothèque locale',
      libraryImporting: 'Indexation de la bibliothèque documentaire...',
      libraryReady: 'Document(s) indexé(s) dans la bibliothèque locale :',
      libraryEmpty: '',
      libraryClear: 'Vider',
      libraryClearTitle: 'Vider la bibliothèque locale',
      libraryImportFailed: "Impossible d'indexer le document :",
      libraryContextUsed: 'Contexte bibliothèque locale utilisé',
      libraryMediaTitle: 'Bibliothèque',
      libraryImportAction: 'Importer des contenus',
      libraryEmptyView: 'Choisissez un fichier local pour l’ajouter à la bibliothèque.',
      libraryImportErrorView: "L'import a échoué. Essayez un autre fichier ou consultez les diagnostics console.",
      libraryLayoutGrid: 'Grille',
      libraryLayoutList: 'Liste',
      libraryShowInChat: 'Afficher dans le chat',
      libraryShownInChat: 'Affiché depuis la bibliothèque',
      libraryShare: 'Partager',
      libraryDownload: 'Télécharger',
      libraryCopy: 'Copier',
      libraryCopied: 'Copié',
      libraryCopyFailed: 'Impossible de copier ce média.',
      libraryDelete: 'Supprimer de la bibliothèque',
      libraryDeleted: 'Contenu supprimé de la bibliothèque.',
      libraryPreviewClose: "Fermer l'aperçu",
      sourceDocumentUnavailable: 'Document indisponible dans ce navigateur',
      discussions: 'Discussions',
      noMatchingDiscussions: 'Aucune discussion trouvée.',
      moreOptions: 'Plus d’options',
      resizeSidebar: 'Redimensionner le volet',
      projectSourcesLabel: 'Sources projet',
      projectExportLabel: 'Exporter le projet',
      settingsPanelLabel: 'Paramètres Digital Blue Skye AI',
      renameDiscussion: 'Renommer la discussion',
      renameDiscussionPrompt: 'Nom de la discussion',
      exportDiscussion: 'Exporter la discussion',
      deleteDiscussion: 'Supprimer la discussion',
      exportChat: 'Exporter la conversation',
      exportChatEmpty: 'Aucune conversation à exporter pour le moment.',
      deleteChat: 'Supprimer',
      sessionDefault: 'Nouvelle conversation',
      selectedFiles: 'Fichiers sélectionnés :',
      fileLimitReached: 'Limite de pièces jointes atteinte : maximum 15 fichiers.',
      fileLimitPartial: 'Seuls les premiers emplacements disponibles ont été ajoutés. Maximum : 15 fichiers.',
      fileReady: 'Fichiers prêts pour analyse :',
      fileUnsupported: 'Type de fichier non pris en charge :',
      fileReadFailed: 'Impossible de lire le fichier :',
      imageReady: "Image prête pour l'analyse visuelle :",
      imageReadFailed: "Impossible de préparer l'image pour l'analyse visuelle :",
      pdfLoading: 'Lecture du contenu PDF...',
      pdfNoText: 'Aucun texte lisible trouvé dans le PDF :',
      pdfReadFailed: 'Impossible de lire le PDF :',
      docxLoading: 'Lecture du document Word...',
      docxNoText: 'Aucun texte lisible trouvé dans le document Word :',
      docxReadFailed: 'Impossible de lire le document Word :',
      excelLoading: 'Lecture du fichier Excel...',
      excelNoText: 'Aucun contenu lisible trouvé dans le fichier Excel :',
      excelReadFailed: 'Impossible de lire le fichier Excel :',
      ocrLoading: 'Lecture du texte de l\u2019image (OCR)...',
      ocrNoText: 'Aucun texte lisible trouvé dans l\u2019image :',
      ocrUnavailable: 'OCR indisponible dans ce navigateur/session.',
      sendWithoutTextWithFiles: 'Merci d\u2019analyser les fichiers joints.',
      stop: 'Stop',
      stopRequest: 'Stopper la demande en cours',
      requestStopped: 'Demande stoppée.',
      copy: 'Copier',
      copied: 'Copié',
      scrollBottom: 'Aller au dernier message',
      exportDocument: 'Exporter le document',
      regenerate: 'Régénérer',
      regenerateTitle: 'Régénérer cette réponse',
      regenerateWithFilesUnavailable: 'Impossible de régénérer : la réponse précédente reposait sur des fichiers joints. Renvoyez le message avec les fichiers.',
      downloadMd: 'Télécharger Markdown',
      downloadHtml: 'Télécharger HTML',
      downloadPdf: 'Préparer le PDF',
      downloadDocx: 'Télécharger Word',
      expand: 'Dérouler',
      collapse: 'Réduire',
      maximizeTitle: "Agrandir l'assistant IA",
      restoreTitle: "Réduire l'assistant IA",
      reduceTitle: 'Réduire sur le côté',
      reduceRestoreTitle: "Rouvrir l'assistant",
      micOn: 'Activer le micro',
      micOff: 'Arrêter le micro',
      ttsOn: 'Lecture vocale activée',
      ttsOff: 'Lecture vocale désactivée',
      speechUnsupported: 'Dictée vocale non disponible sur ce navigateur',
      loading: '...',
      thinking: 'Réflexion',
      tableStreamingPlaceholder: 'Génération du tableau…',
      reasoningStart: 'Lecture de la demande',
      reasoningAnalyzing: "Analyse de l'intention",
      reasoningRagChecking: 'Consultation des documents du projet',
      reasoningRagFound: 'Sources pertinentes trouvées',
      reasoningRagNone: 'Aucune source projet correspondante',
      reasoningWebSearching: 'Recherche sur le web',
      reasoningWebFound: 'Analyse des résultats de recherche',
      reasoningComposing: 'Rédaction de la réponse',
      reasoningStillWorking: 'Toujours en cours de traitement',
      reasoningFinalizing: 'Finalisation de la réponse',
      rateLimitError: "Le fournisseur IA est temporairement saturé. Réessaie dans quelques instants.",
      hourlyRateLimitError: "Tu as atteint la limite de messages par heure pour ton compte. Réessaie après le prochain top horaire — consulte l'onglet [Utilisation IA](/profile.html#usage) de ton profil pour le détail.",
      friendlyApiError: "Oups, je rencontre un souci temporaire. Réessaie dans quelques secondes.",
      openRouterLimited: "Le moteur de génération est temporairement limité. Les sources ont été récupérées lorsque disponibles, mais la reformulation complète n'a pas pu être générée.",
      openRouterFallbackTitle: 'Synthèse à partir des sources récupérées',
      openRouterFallbackKeyPoints: 'Points clés',
      openRouterFallbackSources: 'Sources utilisées',
      openRouterFallbackMention: 'Mode secours sans reformulation LLM complète.',
      fallbackConnectionError: 'Problème de connexion',
      assistantDown: "L'assistant est indisponible actuellement.",
      greeting: 'Bonjour ! Comment puis-je t’aider ?',
      webSearch: 'Rechercher sur le web',
      webSearching: 'Recherche...',
      webNoResults: 'Aucun résultat web trouvé.'
    };
  }

  let currentLanguage = getPreferredLanguage();
  let i18n = getI18n(currentLanguage);

  function resolveUiIconUrl(fileName) {
    // Utilise le chemin racine absolu qui fonctionne partout (localhost, Netlify, etc.)
    return `/assets/images/ui/${fileName}`;
  }
  function resolveChatbotIconUrl(fileName) {
    return `/assets/images/chatbot/${fileName}`;
  }
  const mdExportIconUrl = resolveChatbotIconUrl('icons8-markdown-64.png');
  const htmlExportIconUrl = resolveChatbotIconUrl('icons8-html-64.png');
  const pdfExportIconUrl = resolveChatbotIconUrl('icons8-pdf-64.png');
  const docxExportIconUrl = resolveChatbotIconUrl('icons8-microsoft-word-64.png');
  const regenerateIconUrl = resolveChatbotIconUrl('icons8-regenerate-64.png');
  const copyPasteIconUrl = resolveUiIconUrl('icons8-copy-paste-48.png');
  const filesIconUrl = resolveUiIconUrl('icons8-files-64.png');
  const driveIconUrl = resolveUiIconUrl('icons8-google-drive-64.png');
  const deleteIconUrl = resolveUiIconUrl('icons8-delete-48.png');
  const webIconUrl = resolveUiIconUrl('icons8-web.gif');
  const sendIconUrl = resolveUiIconUrl('icons8-send-64.png');
  const stopIconUrl = resolveUiIconUrl('icons8-stop-64.png');
  const sidebarIconUrl = resolveUiIconUrl('icons8-sidebar-50.png');
  const createNewIconUrl = resolveUiIconUrl('icons8-create-new-64.png');
  const newFolderIconUrl = resolveUiIconUrl('icons8-new-folder-64.png');
  const libraryIconUrl = resolveUiIconUrl('icons8-library-64.png');
  const searchIconUrl = resolveUiIconUrl('icons8-search-64.png');
  const projectSectionIconUrl = resolveUiIconUrl('icons8-project-64.png');
  const conversationSectionIconUrl = resolveUiIconUrl('icons8-conversation-64.png');

  function createWebSearchButtonMarkup() {
    return `
      <button id="ai-assistant-web-search" class="ai-assistant-web-search-btn" type="button" title="${i18n.webSearch}" aria-label="${i18n.webSearch}" aria-pressed="false">
        <img src="${webIconUrl}" alt="" width="18" height="18">
      </button>`;
  }

  function createAttachControlsMarkup() {
    return `
      <div class="ai-assistant-attach" id="ai-assistant-attach">
        <button id="ai-assistant-attach-toggle" class="ai-assistant-attach-toggle" type="button" aria-haspopup="true" aria-expanded="false" title="${i18n.attach}" aria-label="${i18n.attach}">+</button>
        ${createWebSearchButtonMarkup()}
        <div id="ai-assistant-attach-menu" class="ai-assistant-attach-menu" role="menu" aria-label="${i18n.attachMenu}">
          <button id="ai-assistant-attach-file" class="ai-assistant-attach-item" type="button" role="menuitem">
            <img src="${filesIconUrl}" alt="" aria-hidden="true">
            <span>${i18n.attachFiles}</span>
          </button>
          <button id="ai-assistant-attach-drive" class="ai-assistant-attach-item" type="button" role="menuitem">
            <img src="${driveIconUrl}" alt="" aria-hidden="true">
            <span>${i18n.attachDrive}</span>
          </button>
        </div>
      </div>`;
  }

  function createSessionControlsMarkup() {
    return `
      <div id="ai-assistant-history-panel" class="ai-assistant-session-bar" aria-label="${i18n.historyLabel}">
        <div class="ai-assistant-sidebar-scroll">
        <div class="ai-assistant-sidebar-nav">
          <label class="ai-assistant-session-search-wrap" for="ai-assistant-session-search">
            <img src="${searchIconUrl}" alt="" class="ai-assistant-session-search-icon" aria-hidden="true">
            <input id="ai-assistant-session-search" class="ai-assistant-session-search" type="search" autocomplete="off" placeholder="${i18n.searchConversations}" aria-label="${i18n.searchConversations}">
          </label>
          <button id="ai-assistant-session-new" class="ai-assistant-session-new ai-assistant-sidebar-action" type="button" title="${i18n.newChat}" aria-label="${i18n.newChat}">
            <img src="${createNewIconUrl}" alt="" aria-hidden="true">
            <span>${i18n.newChat}</span>
          </button>
        </div>
        <button id="ai-assistant-session-library" class="ai-assistant-session-library ai-assistant-sidebar-action" type="button" title="${i18n.library}" aria-label="${i18n.library}">
          <img src="${libraryIconUrl}" alt="" aria-hidden="true">
          <span>${i18n.library}</span>
        </button>
        <div id="ai-assistant-projects-section" class="ai-assistant-sidebar-section ai-assistant-projects-block">
          <div class="ai-assistant-section-header ai-assistant-projects-head">
            <button id="ai-assistant-projects-toggle" class="ai-assistant-section-toggle" type="button" aria-expanded="true" aria-controls="ai-assistant-project-list">
              <span class="ai-assistant-section-chevron" aria-hidden="true">›</span>
              <img class="ai-assistant-section-icon" src="${projectSectionIconUrl}" alt="" aria-hidden="true">
              <span class="ai-assistant-section-title">${i18n.projects}</span>
              <span id="ai-assistant-project-count" class="ai-assistant-section-count">(0)</span>
            </button>
            <button id="ai-assistant-project-create" type="button" title="${i18n.createProject}" aria-label="${i18n.createProject}">+</button>
          </div>
          <div id="ai-assistant-project-list" class="ai-assistant-project-list" role="list"></div>
        </div>
        <div id="ai-assistant-recent-section" class="ai-assistant-sidebar-section ai-assistant-recent-block">
          <div class="ai-assistant-section-header ai-assistant-session-heading">
            <button id="ai-assistant-recent-toggle" class="ai-assistant-section-toggle" type="button" aria-expanded="true" aria-controls="ai-assistant-session-list">
              <span class="ai-assistant-section-chevron" aria-hidden="true">›</span>
              <img class="ai-assistant-section-icon" src="${conversationSectionIconUrl}" alt="" aria-hidden="true">
              <span class="ai-assistant-session-label ai-assistant-section-title">${i18n.recentDiscussions}</span>
              <span id="ai-assistant-recent-count" class="ai-assistant-section-count">(0)</span>
            </button>
          </div>
        </div>
        <select id="ai-assistant-session-select" class="ai-assistant-session-select" aria-label="${i18n.historyLabel}" hidden></select>
        <div id="ai-assistant-session-list" class="ai-assistant-session-list" role="listbox" aria-label="${i18n.historyLabel}"></div>
        <button id="ai-assistant-settings-open" class="ai-assistant-settings-open ai-assistant-sidebar-action" type="button" title="${i18n.settings}" aria-label="${i18n.settings}">
          <span aria-hidden="true">*</span>
          <span>${i18n.settings}</span>
        </button>
        <div class="ai-assistant-session-tools">
          <button id="ai-assistant-session-export" class="ai-assistant-session-export" type="button" title="${i18n.exportChat}" aria-label="${i18n.exportChat}">
            <img src="${filesIconUrl}" alt="" aria-hidden="true">
          </button>
          <button id="ai-assistant-session-delete" class="ai-assistant-session-delete" type="button" title="${i18n.deleteChat}" aria-label="${i18n.deleteChat}">
            <img src="${deleteIconUrl}" alt="" aria-hidden="true">
          </button>
        </div>
        </div>
        <span id="ai-assistant-sidebar-resize" class="ai-assistant-sidebar-resize" role="separator" aria-orientation="vertical" tabindex="0" title="${i18n.resizeSidebar}" aria-label="${i18n.resizeSidebar}"></span>
        <div id="ai-assistant-session-menu" class="ai-assistant-session-context-menu" role="menu" aria-hidden="true">
          <button id="ai-assistant-session-menu-rename" type="button" role="menuitem">
            <img src="${createNewIconUrl}" alt="" aria-hidden="true">
            <span>${i18n.renameDiscussion}</span>
          </button>
          <button id="ai-assistant-session-menu-export" type="button" role="menuitem">
            <img src="${filesIconUrl}" alt="" aria-hidden="true">
            <span>${i18n.exportDiscussion}</span>
          </button>
          <button id="ai-assistant-session-menu-delete" type="button" role="menuitem">
            <img src="${deleteIconUrl}" alt="" aria-hidden="true">
            <span>${i18n.deleteDiscussion}</span>
          </button>
        </div>
        <div id="ai-assistant-project-menu" class="ai-assistant-project-context-menu" role="menu" aria-hidden="true">
          <button type="button" role="menuitem" data-project-action="open">Ouvrir le projet</button>
          <button type="button" role="menuitem" data-project-action="rename">Renommer</button>
          <button type="button" role="menuitem" data-project-action="duplicate">Dupliquer</button>
          <div class="ai-assistant-project-sources-menu" role="none">
            <button type="button" role="menuitem" class="ai-assistant-project-sources-trigger" data-project-action="sources-menu" aria-haspopup="true">
              <span>Sources</span>
              <span class="ai-assistant-project-menu-chevron" aria-hidden="true">›</span>
            </button>
            <div class="ai-assistant-project-sources-submenu" role="menu" aria-label="Sources projet">
              <button type="button" role="menuitem" data-project-source-action="add">Ajouter une source</button>
              <button type="button" role="menuitem" data-project-source-action="import">Importer un document</button>
              <button type="button" role="menuitem" data-project-source-action="link">Lier depuis la bibliothèque</button>
              <button type="button" role="menuitem" data-project-source-action="view">Voir les sources du projet</button>
            </div>
          </div>
          <div class="ai-assistant-project-export-menu" role="none">
            <button type="button" role="menuitem" class="ai-assistant-project-export-trigger" data-project-action="export-menu" aria-haspopup="true">
              <span>Exporter le projet</span>
              <span class="ai-assistant-project-menu-chevron" aria-hidden="true">›</span>
            </button>
            <div class="ai-assistant-project-export-submenu" role="menu" aria-label="Exporter le projet">
              <button type="button" role="menuitem" data-project-export="json">JSON technique</button>
              <button type="button" role="menuitem" data-project-export="html">Rapport HTML</button>
              <button type="button" role="menuitem" data-project-export="pdf">PDF imprimable</button>
              <button type="button" role="menuitem" data-project-export="zip">ZIP complet</button>
            </div>
          </div>
          <button type="button" role="menuitem" data-project-action="share">Partager le projet</button>
          <button type="button" role="menuitem" data-project-action="appearance">Changer l'icône du projet</button>
          <button type="button" role="menuitem" data-project-action="delete" class="ai-assistant-project-menu-delete">Supprimer</button>
        </div>
      </div>`;
  }

  function createLibraryViewMarkup() {
    return `
      <section id="ai-assistant-library-view" class="ai-assistant-library-view" aria-label="${i18n.library}" hidden>
        <div class="ai-assistant-library-view-inner">
          <div class="ai-assistant-library-view-head">
            <h3 id="ai-assistant-library-view-title">${i18n.libraryMediaTitle}</h3>
            <div class="ai-assistant-library-view-tools">
              <span id="ai-assistant-library-count" class="ai-assistant-library-count">${i18n.libraryEmpty}</span>
              <div class="ai-assistant-library-layout-toggle" role="group" aria-label="${i18n.library}">
                <button id="ai-assistant-library-layout-grid" class="is-active" type="button">${i18n.libraryLayoutGrid}</button>
                <button id="ai-assistant-library-layout-list" type="button">${i18n.libraryLayoutList}</button>
              </div>
              <button id="ai-assistant-library-import" class="ai-assistant-library-import" type="button">
                <img src="${newFolderIconUrl}" alt="" aria-hidden="true">
                <span>${i18n.libraryImportAction}</span>
              </button>
              <button id="ai-assistant-library-clear" class="ai-assistant-library-clear" type="button" title="${i18n.libraryClearTitle}" aria-label="${i18n.libraryClearTitle}" hidden>${i18n.libraryClear}</button>
            </div>
          </div>
          <div id="ai-assistant-library-grid" class="ai-assistant-library-grid"></div>
          <p id="ai-assistant-library-empty" class="ai-assistant-library-empty">${i18n.libraryEmptyView}</p>
        </div>
        <div id="ai-assistant-library-card-menu" class="ai-assistant-library-card-menu" role="menu" aria-hidden="true">
          <button id="ai-assistant-library-menu-share" type="button" role="menuitem">
            <span aria-hidden="true">↥</span>
            <span>${i18n.libraryShare}</span>
          </button>
          <button id="ai-assistant-library-menu-chat" type="button" role="menuitem">
            <span aria-hidden="true">▱</span>
            <span>${i18n.libraryShowInChat}</span>
          </button>
          <button id="ai-assistant-library-menu-delete" type="button" role="menuitem" class="ai-assistant-library-menu-delete">
            <span aria-hidden="true">×</span>
            <span>${i18n.libraryDelete}</span>
          </button>
        </div>
      </section>`;
  }

  function createProjectViewMarkup() {
    const en = currentLanguage === 'en';
    return `
      <section id="ai-assistant-project-view" class="ai-assistant-project-view" aria-label="${en ? 'Project' : 'Projet'}" hidden>
        <div class="ai-assistant-project-view-inner">
          <div class="ai-assistant-project-hero">
            <span id="ai-assistant-project-icon" class="ai-assistant-project-icon" aria-hidden="true">*</span>
            <div>
              <h3 id="ai-assistant-project-title">${en ? 'Project' : 'Projet'}</h3>
              <p id="ai-assistant-project-description"></p>
            </div>
          </div>
          <div id="ai-assistant-project-tabs" class="ai-assistant-project-tabs" role="tablist" aria-label="${en ? 'Project sections' : 'Sections projet'}">
            <button type="button" data-project-tab="conversations">${en ? 'Conversations' : 'Conversations'}</button>
            ${window.DBSMissions ? '<button type="button" data-project-tab="missions">Missions</button>' : ''}
            ${window.DBSMissions ? `<button type="button" data-project-tab="tasks">${en ? 'Tasks' : 'Tâches'}</button>` : ''}
            <button type="button" data-project-tab="sources">${en ? 'Sources' : 'Sources'}</button>
            <button type="button" data-project-tab="memory">${en ? 'Memory' : 'Mémoire'}</button>
            <button type="button" data-project-tab="rag">RAG</button>
            <button type="button" data-project-tab="stats">${en ? 'Statistics' : 'Statistiques'}</button>
            <button type="button" data-project-tab="settings">${en ? 'Settings' : 'Paramètres'}</button>
          </div>
          <div id="ai-assistant-project-content" class="ai-assistant-project-content"></div>
        </div>
      </section>`;
  }

  function createSettingsViewMarkup() {
    return `
      <section id="ai-assistant-settings-view" class="ai-assistant-settings-view" aria-label="Paramètres Digital Blue Skye AI" hidden>
        <div class="ai-assistant-settings-view-inner">
          <div class="ai-assistant-settings-head">
            <h3>Paramètres</h3>
            <p>Profil, IA, recherche web, documents, apparence et données.</p>
          </div>
          <div id="ai-assistant-settings-sections" class="ai-assistant-settings-sections"></div>
        </div>
      </section>`;
  }

  function createSourcesPanelMarkup() {
    return `
      <aside id="ai-assistant-sources-panel" class="ai-assistant-sources-panel ai-sources-panel" aria-hidden="true" aria-label="Sources">
        <div class="ai-sources-panel-header">
          <h3 class="ai-sources-panel-title"><span class="ai-sources-panel-title-label">Sources</span><span class="ai-sources-panel-count" id="ai-assistant-sources-panel-count" hidden></span></h3>
          <button id="ai-assistant-sources-panel-close" class="ai-sources-panel-close" type="button" aria-label="${currentLanguage === 'en' ? 'Close' : 'Fermer'}">&times;</button>
        </div>
        <div id="ai-assistant-sources-panel-body" class="ai-sources-panel-body"></div>
      </aside>`;
  }

  // Garde-fou : garantit que #ai-assistant-sources-panel existe toujours dans
  // le DOM apres l'init, meme si ensureAssistantMarkup() a pris la branche
  // "panel deja present" (qui ne reinjecte pas le contenu du gabarit initial).
  function ensureSourcesPanel() {
    let el = document.getElementById('ai-assistant-sources-panel');
    if (el) return el;
    const host = document.getElementById('ai-assistant-panel') || document.body;
    host.insertAdjacentHTML('beforeend', createSourcesPanelMarkup());
    return document.getElementById('ai-assistant-sources-panel');
  }

  // Rail d'icones permanent (facon ChatGPT) au bord gauche du panneau. Il ne
  // duplique aucune logique : chaque icone declenche le bouton existant de la
  // barre laterale complete (recherche, nouvelle discussion, bibliotheque…).
  function createSidebarRailMarkup() {
    return `
      <nav id="ai-assistant-rail" class="ai-assistant-rail" aria-label="${currentLanguage === 'en' ? 'Sidebar' : 'Barre latérale'}">
        <div class="ai-assistant-rail-group">
          <button class="ai-assistant-rail-btn" type="button" data-rail="toggle" title="${i18n.historyToggle}" aria-label="${i18n.historyToggle}"><img src="${sidebarIconUrl}" alt="" aria-hidden="true"></button>
        </div>
      </nav>`;
  }

  function ensureSidebarRail() {
    const host = document.getElementById('ai-assistant-panel');
    if (!host || document.getElementById('ai-assistant-rail')) return;
    if (!document.getElementById('ai-assistant-sidebar-shell')) {
      host.insertAdjacentHTML('beforeend', '<div id="ai-assistant-sidebar-shell" class="ai-assistant-sidebar-shell" aria-hidden="true"></div>');
    }
    host.insertAdjacentHTML('beforeend', createSidebarRailMarkup());
    host.classList.add('has-rail');
    const rail = document.getElementById('ai-assistant-rail');
    const trigger = (id) => document.getElementById(id)?.click();
    const isHistoryOpen = () => host.classList.contains('has-history-open');
    rail.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-rail]');
      if (!btn) return;
      if (btn.dataset.rail === 'toggle') trigger('ai-assistant-history-toggle');
      rail.querySelectorAll('.ai-assistant-rail-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.rail === 'toggle' && isHistoryOpen()));
    });
  }

  // Note : l'ancien menu profil (facon ChatGPT) ancre au rail de la sidebar a
  // ete retire. Le point d'entree compte unique est desormais l'avatar en bas
  // du rail gauche (voir scripts/dbs-auth.js, .dbs-account-popover), qui
  // regroupe Profil / Preferences IA / Parametres / Theme / Deconnexion.
  // #ai-assistant-settings-open reste en DOM : c'est le mecanisme interne que
  // la pop-up compte declenche pour ouvrir la vue Parametres de l'assistant.

  // Modale de recherche de discussions (facon ChatGPT) declenchee depuis le rail.
  // Elle reutilise les donnees existantes (sessionsState) et switchSession().
  function ensureSearchModal() {
    if (document.getElementById('ai-assistant-search-modal')) return;
    const host = document.getElementById('ai-assistant-panel') || document.body;
    const placeholder = currentLanguage === 'en' ? 'Search chats...' : 'Rechercher des discussions…';
    host.insertAdjacentHTML('beforeend', `
      <div id="ai-assistant-search-modal" class="ai-assistant-search-modal" aria-hidden="true" hidden>
        <div class="ai-assistant-search-modal-backdrop" data-search-close></div>
        <div class="ai-assistant-search-dialog" role="dialog" aria-modal="true" aria-label="${placeholder}">
          <div class="ai-assistant-search-input-row">
            <img src="${searchIconUrl}" alt="" class="ai-assistant-search-input-icon" aria-hidden="true">
            <input id="ai-assistant-search-modal-input" class="ai-assistant-search-modal-input" type="search" autocomplete="off" placeholder="${placeholder}" aria-label="${placeholder}">
            <button class="ai-assistant-search-modal-close" type="button" data-search-close aria-label="${currentLanguage === 'en' ? 'Close' : 'Fermer'}">&times;</button>
          </div>
          <div id="ai-assistant-search-results" class="ai-assistant-search-results" role="listbox"></div>
        </div>
      </div>`);

    const modal = document.getElementById('ai-assistant-search-modal');
    const input = document.getElementById('ai-assistant-search-modal-input');
    const results = document.getElementById('ai-assistant-search-results');

    modal.addEventListener('click', (event) => {
      if (event.target.closest('[data-search-close]')) { closeSearchModal(); return; }
      const row = event.target.closest('[data-session-id]');
      if (row) { switchSession(row.dataset.sessionId); closeSearchModal(); return; }
      if (event.target.closest('[data-search-new]')) {
        closeSearchModal();
        document.getElementById('ai-assistant-session-new')?.click();
      }
    });
    input.addEventListener('input', () => renderSearchResults(input.value));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !modal.hidden) closeSearchModal();
    });
  }

  function renderSearchResults(query) {
    const results = document.getElementById('ai-assistant-search-results');
    if (!results) return;
    results.innerHTML = '';
    const q = String(query || '').trim().toLowerCase();

    const newRow = document.createElement('button');
    newRow.type = 'button';
    newRow.className = 'ai-assistant-search-result ai-assistant-search-result-new';
    newRow.setAttribute('data-search-new', '');
    newRow.innerHTML = `<img src="${createNewIconUrl}" alt="" aria-hidden="true"><span>${i18n.newChat}</span>`;
    results.appendChild(newRow);

    const sessions = (sessionsState.sessions || [])
      .map((session) => ({ session, title: getSessionDisplayTitle(session) }))
      .filter(({ title }) => !q || title.toLowerCase().includes(q))
      .sort((a, b) => (b.session.updatedAt || 0) - (a.session.updatedAt || 0));

    if (!sessions.length) {
      const empty = document.createElement('p');
      empty.className = 'ai-assistant-search-empty';
      empty.textContent = currentLanguage === 'en' ? 'No matching chat.' : 'Aucune discussion trouvée.';
      results.appendChild(empty);
      return;
    }

    sessions.forEach(({ session, title }) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'ai-assistant-search-result';
      row.dataset.sessionId = session.id;
      if (session.id === sessionsState.activeSessionId) row.classList.add('is-active');
      const date = new Date(session.updatedAt || Date.now());
      const dateLabel = Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(currentLanguage === 'en' ? 'en-US' : 'fr-FR', { month: 'short', day: 'numeric' });
      const count = normalizeHistory(session.history).length;
      const meta = [dateLabel, count ? `${count} msg` : ''].filter(Boolean).join(' · ');
      row.innerHTML = `<span class="ai-assistant-search-result-title"></span><span class="ai-assistant-search-result-meta"></span>`;
      row.querySelector('.ai-assistant-search-result-title').textContent = title;
      row.querySelector('.ai-assistant-search-result-meta').textContent = meta;
      results.appendChild(row);
    });
  }

  function openSearchModal() {
    ensureSearchModal();
    const modal = document.getElementById('ai-assistant-search-modal');
    const input = document.getElementById('ai-assistant-search-modal-input');
    if (!modal) return;
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    void modal.offsetWidth; // force un reflow pour declencher la transition
    modal.classList.add('is-open'); // pas de rAF : il est gele en onglet d'arriere-plan
    if (input) { input.value = ''; }
    renderSearchResults('');
    setTimeout(() => input?.focus(), 60);
  }

  function closeSearchModal() {
    const modal = document.getElementById('ai-assistant-search-modal');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    setTimeout(() => { modal.hidden = true; }, 180);
  }

  // Modale de creation de projet (facon ChatGPT) qui remplace la window.prompt.
  function ensureProjectModal() {
    if (document.getElementById('ai-assistant-project-modal')) return;
    const host = document.getElementById('ai-assistant-panel') || document.body;
    const en = currentLanguage === 'en';
    host.insertAdjacentHTML('beforeend', `
      <div id="ai-assistant-project-modal" class="ai-assistant-search-modal ai-assistant-input-modal" aria-hidden="true" hidden>
        <div class="ai-assistant-search-modal-backdrop" data-project-close></div>
        <div class="ai-assistant-input-dialog" role="dialog" aria-modal="true" aria-label="${en ? 'Create a project' : 'Créer un projet'}">
          <div class="ai-assistant-input-modal-head">
            <h3 class="ai-assistant-input-modal-title">${en ? 'Create a project' : 'Créer un projet'}</h3>
            <button class="ai-assistant-search-modal-close" type="button" data-project-close aria-label="${en ? 'Close' : 'Fermer'}">&times;</button>
          </div>
          <label class="ai-assistant-input-modal-label" for="ai-assistant-project-name-input">${en ? 'Project name' : 'Nom du projet'}</label>
          <input id="ai-assistant-project-name-input" class="ai-assistant-input-modal-field" type="text" maxlength="80" autocomplete="off" placeholder="${en ? 'e.g. Trip to Istanbul' : 'Ex. Voyage à Istanbul'}">
          <p class="ai-assistant-input-modal-hint">${en ? 'Projects keep chats, files and sources together in one place.' : 'Les projets regroupent les discussions, fichiers et sources en un seul endroit.'}</p>
          <div class="ai-assistant-input-modal-actions">
            <button class="ai-assistant-input-modal-btn ai-assistant-input-modal-btn-ghost" type="button" data-project-close>${en ? 'Cancel' : 'Annuler'}</button>
            <button class="ai-assistant-input-modal-btn ai-assistant-input-modal-btn-primary" type="button" data-project-confirm>${en ? 'Create project' : 'Créer un projet'}</button>
          </div>
        </div>
      </div>`);

    const modal = document.getElementById('ai-assistant-project-modal');
    const input = document.getElementById('ai-assistant-project-name-input');
    const confirm = () => {
      if (createProjectWithName(input.value)) closeProjectModal();
      else input.focus();
    };
    modal.addEventListener('click', (event) => {
      if (event.target.closest('[data-project-close]')) closeProjectModal();
      else if (event.target.closest('[data-project-confirm]')) confirm();
    });
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') { event.preventDefault(); confirm(); }
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !modal.hidden) closeProjectModal();
    });
  }

  function openProjectModal() {
    ensureProjectModal();
    const modal = document.getElementById('ai-assistant-project-modal');
    const input = document.getElementById('ai-assistant-project-name-input');
    if (!modal) return;
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    void modal.offsetWidth;
    modal.classList.add('is-open');
    if (input) input.value = '';
    setTimeout(() => input?.focus(), 60);
  }

  function closeProjectModal() {
    const modal = document.getElementById('ai-assistant-project-modal');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    setTimeout(() => { modal.hidden = true; }, 180);
  }

  function createMediaPreviewMarkup() {
    return `
      <div id="ai-assistant-media-preview" class="ai-assistant-media-preview" aria-hidden="true" hidden>
        <div class="ai-assistant-media-preview-panel" role="dialog" aria-modal="true" aria-label="${i18n.libraryMediaTitle}">
          <div class="ai-assistant-media-preview-toolbar">
            <span id="ai-assistant-media-preview-title" class="ai-assistant-media-preview-title"></span>
            <button id="ai-assistant-media-preview-copy" type="button">${i18n.libraryCopy}</button>
            <button id="ai-assistant-media-preview-share" type="button">${i18n.libraryShare}</button>
            <button id="ai-assistant-media-preview-download" type="button">${i18n.libraryDownload}</button>
            <button id="ai-assistant-media-preview-close" type="button" aria-label="${i18n.libraryPreviewClose}">×</button>
          </div>
          <div id="ai-assistant-media-preview-body" class="ai-assistant-media-preview-body"></div>
        </div>
      </div>`;
  }

  function createHistoryToggleMarkup() {
    return `
      <button id="ai-assistant-history-toggle" class="ai-assistant-history-toggle" type="button" title="${i18n.historyToggle}" aria-label="${i18n.historyToggle}" aria-expanded="true" aria-controls="ai-assistant-history-panel">
        <img src="${sidebarIconUrl}" alt="" aria-hidden="true">
      </button>`;
  }

  function createStopButtonMarkup() {
    return `<button id="ai-assistant-stop" class="ai-assistant-stop-btn" type="button" title="${i18n.stopRequest}" aria-label="${i18n.stopRequest}" hidden><img src="${stopIconUrl}" alt="" aria-hidden="true" style="width: 24px; height: 24px;"></button>`;
  }

  function createVoiceControlsMarkup(micIconUrl, voiceIconUrl) {
    // Voice selection is managed from profile.html#ai-settings. The composer only keeps immediate voice actions.
    return `
      <select id="ai-assistant-voice-select" class="ai-assistant-voice-select ai-assistant-voice-select-composer" aria-hidden="true" tabindex="-1"></select>
      <div class="ai-assistant-voice-controls">
        <button id="ai-assistant-mic" type="button" class="ai-assistant-voice-btn" title="${i18n.micOn}" aria-label="${i18n.micOn}">
          <img src="${micIconUrl}" alt="" aria-hidden="true">
        </button>
        <button id="ai-assistant-tts" type="button" class="ai-assistant-voice-btn is-active" title="${i18n.ttsOn}" aria-label="${i18n.ttsOn}">
          <img src="${voiceIconUrl}" alt="" aria-hidden="true">
        </button>
      </div>`;
  }

  function ensureAssistantMarkup() {
    const launcher = document.getElementById('ai-assistant-launcher');
    const panel = document.getElementById('ai-assistant-panel');
    const micIconUrl = resolveUiIconUrl('icons8-mic-48.png');
    const voiceIconUrl = resolveUiIconUrl('icons8-voice-64.png');
    if (!launcher || !panel) {
      const markup = `
        <button id="ai-assistant-launcher" class="ai-assistant-launcher" type="button">
          <img class="ai-assistant-launcher-robot" src="/assets/images/logo/Robot.png" alt="" width="56" height="56" loading="lazy" aria-hidden="true">
        </button>
        <aside id="ai-assistant-panel" class="ai-assistant-panel" aria-hidden="true">
          <header class="ai-assistant-header">
            ${createHistoryToggleMarkup()}
            <img class="ai-assistant-header-logo" src="/assets/images/logo/AI.png" alt="" width="42" height="46" loading="lazy" aria-hidden="true">
            <button id="ai-assistant-reduce" class="ai-assistant-reduce" type="button" title="${i18n.reduceTitle}" aria-label="${i18n.reduceTitle}"><span aria-hidden="true"></span></button>
            <button id="ai-assistant-expand" class="ai-assistant-expand" type="button" title="${i18n.maximizeTitle}" aria-label="${i18n.maximizeTitle}" aria-pressed="false"><span aria-hidden="true"></span></button>
            <button id="ai-assistant-close" class="ai-assistant-close" type="button">&times;</button>
          </header>
          ${createSessionControlsMarkup()}
          <div id="ai-assistant-rag-status" class="ai-assistant-rag-status" hidden></div>
          <div id="ai-assistant-messages" class="ai-assistant-messages"></div>
          ${createLibraryViewMarkup()}
          ${createProjectViewMarkup()}
          ${createSettingsViewMarkup()}
          ${createSourcesPanelMarkup()}
          <button id="ai-assistant-scroll-bottom" class="ai-assistant-scroll-bottom" type="button" title="${i18n.scrollBottom}" aria-label="${i18n.scrollBottom}" aria-hidden="true">
            <span aria-hidden="true"></span>
          </button>
          <form id="ai-assistant-form" class="ai-assistant-form">
            <div id="ai-assistant-attachment-preview-tray" class="ai-assistant-attachment-preview-tray" hidden></div>
            ${createAttachControlsMarkup()}
            <textarea id="ai-assistant-input" autocomplete="off" placeholder="${i18n.inputPlaceholder}" rows="1"></textarea>
            <div class="ai-assistant-composer-right">
              ${createVoiceControlsMarkup(micIconUrl, voiceIconUrl)}
              ${createStopButtonMarkup()}
              <button type="submit" class="ai-assistant-send-btn"><img src="${sendIconUrl}" alt="${i18n.send}"></button>
            </div>
          </form>
          <span class="ai-assistant-resize-handle ai-assistant-resize-handle-nw" data-resize-corner="nw" aria-hidden="true"></span>
          <span class="ai-assistant-resize-handle ai-assistant-resize-handle-ne" data-resize-corner="ne" aria-hidden="true"></span>
          <span class="ai-assistant-resize-handle ai-assistant-resize-handle-sw" data-resize-corner="sw" aria-hidden="true"></span>
          <span class="ai-assistant-resize-handle ai-assistant-resize-handle-se" data-resize-corner="se" aria-hidden="true"></span>
          ${createMediaPreviewMarkup()}
        </aside>`;
      document.body.insertAdjacentHTML('beforeend', markup);
      return;
    }

    const form = document.getElementById('ai-assistant-form');
    const closeBtn = document.getElementById('ai-assistant-close');
    const header = document.querySelector('#ai-assistant-panel .ai-assistant-header');
    if (closeBtn) closeBtn.classList.add('ai-assistant-close');
    if (!form) return;

    if (header) {
      const oldTitleWrap = header.querySelector('.ai-assistant-title-wrap');
      if (oldTitleWrap) oldTitleWrap.remove();
      const oldHeaderIcon = header.querySelector('.ai-assistant-header-icon');
      if (oldHeaderIcon) oldHeaderIcon.className = 'ai-assistant-header-logo';
      if (!header.querySelector('.ai-assistant-header-logo')) {
        const logo = document.createElement('img');
        logo.className = 'ai-assistant-header-logo';
        logo.src = '/assets/images/logo/AI.png';
        logo.alt = '';
        logo.width = 42;
        logo.height = 46;
        logo.loading = 'lazy';
        logo.setAttribute('aria-hidden', 'true');
        header.appendChild(logo);
      }
    }

    if (!document.getElementById('ai-assistant-session-select')) {
      const wrapper = document.createElement('div');
      wrapper.innerHTML = createSessionControlsMarkup().trim();
      if (header && header.parentNode) {
        header.insertAdjacentElement('afterend', wrapper.firstElementChild);
      }
    }
    const sessionBar = document.querySelector('#ai-assistant-panel .ai-assistant-session-bar');
    if (sessionBar) {
      if (!sessionBar.id) sessionBar.id = 'ai-assistant-history-panel';
      sessionBar.setAttribute('aria-label', i18n.historyLabel);
      if (!document.getElementById('ai-assistant-session-list')) {
        const wrapper = document.createElement('div');
        wrapper.innerHTML = createSessionControlsMarkup().trim();
        sessionBar.replaceWith(wrapper.firstElementChild);
      }
    }

    if (!document.getElementById('ai-assistant-history-toggle') && header) {
      header.insertAdjacentHTML('beforeend', createHistoryToggleMarkup().trim());
    }

    if (!document.getElementById('ai-assistant-scroll-bottom')) {
      const messages = document.getElementById('ai-assistant-messages');
      if (messages) {
        messages.insertAdjacentHTML(
          'afterend',
          `<button id="ai-assistant-scroll-bottom" class="ai-assistant-scroll-bottom" type="button" title="${i18n.scrollBottom}" aria-label="${i18n.scrollBottom}" aria-hidden="true"><span aria-hidden="true"></span></button>`
        );
      }
    }

    if (!document.getElementById('ai-assistant-library-view')) {
      const messages = document.getElementById('ai-assistant-messages');
      if (messages) messages.insertAdjacentHTML('afterend', createLibraryViewMarkup().trim());
    }

    if (!document.getElementById('ai-assistant-project-view')) {
      const library = document.getElementById('ai-assistant-library-view');
      const messages = document.getElementById('ai-assistant-messages');
      if (library) library.insertAdjacentHTML('afterend', createProjectViewMarkup().trim());
      else if (messages) messages.insertAdjacentHTML('afterend', createProjectViewMarkup().trim());
    }

    if (!document.getElementById('ai-assistant-settings-view')) {
      const projectView = document.getElementById('ai-assistant-project-view');
      const library = document.getElementById('ai-assistant-library-view');
      if (projectView) projectView.insertAdjacentHTML('afterend', createSettingsViewMarkup().trim());
      else if (library) library.insertAdjacentHTML('afterend', createSettingsViewMarkup().trim());
    }

    if (!document.getElementById('ai-assistant-media-preview')) {
      panel.insertAdjacentHTML('beforeend', createMediaPreviewMarkup().trim());
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.classList.add('ai-assistant-send-btn');

    if (!document.getElementById('ai-assistant-attach-toggle')) {
      const wrapper = document.createElement('div');
      wrapper.innerHTML = createAttachControlsMarkup().trim();
      const attach = wrapper.firstElementChild;
      if (attach) {
        const reference = form.querySelector('#ai-assistant-input') || form.firstChild;
        if (reference) {
          form.insertBefore(attach, reference);
        } else {
          form.appendChild(attach);
        }
      }
    }

    if (!document.getElementById('ai-assistant-web-search')) {
      const attach = document.getElementById('ai-assistant-attach');
      const attachMenu = document.getElementById('ai-assistant-attach-menu');
      const wrapper = document.createElement('div');
      wrapper.innerHTML = createWebSearchButtonMarkup().trim();
      const webButton = wrapper.firstElementChild;
      if (attach && webButton) {
        if (attachMenu) {
          attach.insertBefore(webButton, attachMenu);
        } else {
          attach.appendChild(webButton);
        }
      }
    }

    if (!document.getElementById('ai-assistant-mic') || !document.getElementById('ai-assistant-tts')) {
      const submitButton = form.querySelector('.ai-assistant-send-btn') || form.querySelector('button[type="submit"]');
      const wrapper = document.createElement('div');
      wrapper.innerHTML = createVoiceControlsMarkup(micIconUrl, voiceIconUrl).trim();
      const appendedNodes = Array.from(wrapper.children);
      if (appendedNodes.length) {
        if (submitButton) {
          appendedNodes.forEach((node) => form.insertBefore(node, submitButton));
        } else {
          appendedNodes.forEach((node) => form.appendChild(node));
        }
      }
    } else if (!document.getElementById('ai-assistant-voice-select')) {
      const submitButton = form.querySelector('.ai-assistant-send-btn') || form.querySelector('button[type="submit"]');
      const select = document.createElement('select');
      select.id = 'ai-assistant-voice-select';
      select.className = 'ai-assistant-voice-select ai-assistant-voice-select-composer';
      select.setAttribute('aria-hidden', 'true');
      select.tabIndex = -1;
      if (submitButton) {
        form.insertBefore(select, submitButton);
      } else {
        form.appendChild(select);
      }
    }

    if (!document.getElementById('ai-assistant-stop')) {
      const submitButton = form.querySelector('.ai-assistant-send-btn') || form.querySelector('button[type="submit"]');
      const wrapper = document.createElement('div');
      wrapper.innerHTML = createStopButtonMarkup().trim();
      const stopButton = wrapper.firstElementChild;
      if (stopButton) {
        if (submitButton) form.insertBefore(stopButton, submitButton);
        else form.appendChild(stopButton);
      }
    }
  }

  ensureAssistantMarkup();
  ensureSourcesPanel();
  ensureSidebarRail();

  // Endpoint IA. Par defaut : appel direct au Worker IA (comportement
  // historique, non regressif). Pour activer l'ENFORCEMENT SERVEUR (session
  // verifiee + rate limit + logs), definir dans la page :
  //   window.DBS_AI_ENDPOINT = 'https://digitalblueskye-api.<compte>.workers.dev/ai/chat'
  // Le proxy /ai/chat exige un cookie de session (credentials: 'include') et
  // renvoie 401 AUTH_REQUIRED si non connecte. Voir docs/CHATBOT_AUTH_SECURITY.md.
  const API_ENDPOINT = String(window.DBS_AI_ENDPOINT || '').trim() ||
    'https://digitalblueskye-ai.djelloulabid75.workers.dev';
  const API_USES_PROXY = /\/ai\/chat$/.test(API_ENDPOINT);
  // Streaming SSE (premier token affiche des qu'il arrive). Kill-switch sans
  // redeploiement : window.DBS_AI_STREAMING = false dans la page. Le Worker
  // retombe de lui-meme sur la reponse JSON classique si le flux ne peut pas
  // s'ouvrir — le front gere les deux formats quoi qu'il arrive.
  const STREAMING_ENABLED = window.DBS_AI_STREAMING !== false;
  // Comparaison multi-modele (Phase Bonus) : reglage LOCAL au navigateur
  // uniquement — jamais synchronise via DBSAuth.saveAssistantPreferences()/
  // D1 (contrairement a chatDensity, etc.), pour eviter
  // toute migration de schema cote base. Toggle dans Parametres IA
  // (profile.html, attribut data-dbs-compare-models-toggle), lu ici a
  // chaque envoi de message (pas de cache module-level comme
  // STREAMING_ENABLED) pour refleter un changement fait dans un autre
  // onglet sans recharger la page.
  const COMPARE_MODELS_STORAGE_KEY = 'dbs_compare_models_enabled';
  function isCompareModelsEnabled() {
    try { return localStorage.getItem(COMPARE_MODELS_STORAGE_KEY) === '1'; } catch (_) { return false; }
  }
  const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.readonly';
  const DRIVE_PICKER_SCRIPT_URL = 'https://apis.google.com/js/api.js';
  const GOOGLE_IDENTITY_SCRIPT_URL = 'https://accounts.google.com/gsi/client';
  const HTML2PDF_SCRIPT_URL = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
  const JSPDF_SCRIPT_URL = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
  // SRI pour les librairies CDN versionnées/figées chargées dynamiquement.
  // apis.google.com (Picker) et pdf.worker.min.js sont volontairement exclus (voir docs/ARCHITECTURE.md).
  const SRI_HASHES = {
    'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js':
      'sha384-Yv5O+t3uE3hunW8uyrbpPW3iw6/5/Y7HitWJBLgqfMoA36NogMmy+8wWZMpn3HWc',
    'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js':
      'sha384-JcnsjUPPylna1s1fvi1u12X5qjY5OL56iySh75FdtrwhO/SWXgMjoVqcKyIIWOLk',
    'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js':
      'sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F',
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js':
      'sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e',
    'https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js':
      'sha384-/cXAMbzovUIKbBERjPmR3SnPTh8siWr5lsvFYj1Uq4XP0yaJUZJmsh0YXyGv5P0y',
    'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js':
      'sha384-vtjasyidUo0kW94K5MXDXntzOJpQgBKXmE7e2Ga4LG0skTTLeBi97eFAXsqewJjw',
    'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js':
      'sha384-+mbV2IY1Zk/X1p/nWllGySJSUN8uMs+gUAN10Or95UBH0fpj6GfKgPmgC5EXieXG',
    'https://cdnjs.cloudflare.com/ajax/libs/marked/16.3.0/lib/marked.umd.min.js':
      'sha384-28tGVU6cfNCYHN01DPkRbQ5zNcqr7cHx7RE2PA0Os8oQsE0H1dRIJBoGPX75oXDs',
    'https://cdnjs.cloudflare.com/ajax/libs/dompurify/3.4.8/purify.min.js':
      'sha384-jrsBdrv4eDpEYIq32u13DPbvB6tRmqIDnA6UlgFBoexpetaiWi7g/VbfMEL1WVen',
  };
  // Config Google Drive Picker. Valeurs de repli integrees ici pour que le
  // Drive fonctionne sur TOUTES les pages qui chargent ce script (chat.html
  // plein ecran + les autres pages), et pas seulement index.html ou la config
  // etait definie inline. Ces identifiants sont publics par nature (cle API
  // restreinte par referent HTTP, client ID OAuth expose cote client) ; ils
  // etaient deja committes en clair dans index.html. Une page peut toujours
  // surcharger via window.DBS_GOOGLE_* avant le chargement du script.
  const DRIVE_API_KEY = String(window.DBS_GOOGLE_API_KEY || 'AIzaSyBsG2hp0tLMPue10IACfL3UmlBzZuXwRY0').trim();
  const DRIVE_CLIENT_ID = String(window.DBS_GOOGLE_CLIENT_ID || '281736423201-mpf8m22jn2e3hbo9midf7binrf3a55m2.apps.googleusercontent.com').trim();
  const DRIVE_APP_ID = String(window.DBS_GOOGLE_APP_ID || '281736423201').trim();
  const panel = document.getElementById('ai-assistant-panel');
  const panelHeader = panel ? panel.querySelector('.ai-assistant-header') : null;
  const launcherButton = document.getElementById('ai-assistant-launcher');
  const expandButton = document.getElementById('ai-assistant-expand');
  const reduceButton = document.getElementById('ai-assistant-reduce');
  const closeButton = document.getElementById('ai-assistant-close');
  const messagesContainer = document.getElementById('ai-assistant-messages');
  const scrollBottomButton = document.getElementById('ai-assistant-scroll-bottom');
  const input = document.getElementById('ai-assistant-input');
  const sessionSelect = document.getElementById('ai-assistant-session-select');
  const sessionNewButton = document.getElementById('ai-assistant-session-new');
  const sessionExportButton = document.getElementById('ai-assistant-session-export');
  const sessionDeleteButton = document.getElementById('ai-assistant-session-delete');
  const sessionLabel = document.querySelector('.ai-assistant-session-label');
  const sessionSearchInput = document.getElementById('ai-assistant-session-search');
  const sessionList = document.getElementById('ai-assistant-session-list');
  const sessionLibraryButton = document.getElementById('ai-assistant-session-library');
  const projectsSection = document.getElementById('ai-assistant-projects-section');
  const projectsToggleButton = document.getElementById('ai-assistant-projects-toggle');
  const projectCount = document.getElementById('ai-assistant-project-count');
  const projectCreateButton = document.getElementById('ai-assistant-project-create');
  const projectList = document.getElementById('ai-assistant-project-list');
  const recentSection = document.getElementById('ai-assistant-recent-section');
  const recentToggleButton = document.getElementById('ai-assistant-recent-toggle');
  const recentCount = document.getElementById('ai-assistant-recent-count');
  const settingsOpenButton = document.getElementById('ai-assistant-settings-open');
  const libraryPanel = document.getElementById('ai-assistant-library-panel');
  const libraryCount = document.getElementById('ai-assistant-library-count');
  const libraryList = document.getElementById('ai-assistant-library-list');
  const libraryClearButton = document.getElementById('ai-assistant-library-clear');
  const libraryView = document.getElementById('ai-assistant-library-view');
  const libraryViewTitle = document.getElementById('ai-assistant-library-view-title');
  const libraryImportButton = document.getElementById('ai-assistant-library-import');
  const libraryGrid = document.getElementById('ai-assistant-library-grid');
  const libraryEmpty = document.getElementById('ai-assistant-library-empty');
  const libraryLayoutGridButton = document.getElementById('ai-assistant-library-layout-grid');
  const libraryLayoutListButton = document.getElementById('ai-assistant-library-layout-list');
  const libraryCardMenu = document.getElementById('ai-assistant-library-card-menu');
  const libraryMenuShareButton = document.getElementById('ai-assistant-library-menu-share');
  const libraryMenuChatButton = document.getElementById('ai-assistant-library-menu-chat');
  const libraryMenuDeleteButton = document.getElementById('ai-assistant-library-menu-delete');
  const mediaPreview = document.getElementById('ai-assistant-media-preview');
  const mediaPreviewTitle = document.getElementById('ai-assistant-media-preview-title');
  const mediaPreviewBody = document.getElementById('ai-assistant-media-preview-body');
  const mediaPreviewCopyButton = document.getElementById('ai-assistant-media-preview-copy');
  const mediaPreviewShareButton = document.getElementById('ai-assistant-media-preview-share');
  const mediaPreviewDownloadButton = document.getElementById('ai-assistant-media-preview-download');
  const mediaPreviewCloseButton = document.getElementById('ai-assistant-media-preview-close');
  const projectView = document.getElementById('ai-assistant-project-view');
  const projectIcon = document.getElementById('ai-assistant-project-icon');
  const projectTitle = document.getElementById('ai-assistant-project-title');
  const projectDescription = document.getElementById('ai-assistant-project-description');
  const projectTabs = document.getElementById('ai-assistant-project-tabs');
  const projectContent = document.getElementById('ai-assistant-project-content');
  const settingsView = document.getElementById('ai-assistant-settings-view');
  const settingsSections = document.getElementById('ai-assistant-settings-sections');
  const ragStatus = document.getElementById('ai-assistant-rag-status');
  const sourcesPanel = document.getElementById('ai-assistant-sources-panel');
  const sourcesPanelBody = document.getElementById('ai-assistant-sources-panel-body');
  const sourcesPanelCloseButton = document.getElementById('ai-assistant-sources-panel-close');
  const sidebarResizeHandle = document.getElementById('ai-assistant-sidebar-resize');
  const sessionContextMenu = document.getElementById('ai-assistant-session-menu');
  const projectContextMenu = document.getElementById('ai-assistant-project-menu');
  const sessionMenuRenameButton = document.getElementById('ai-assistant-session-menu-rename');
  const sessionMenuExportButton = document.getElementById('ai-assistant-session-menu-export');
  const sessionMenuDeleteButton = document.getElementById('ai-assistant-session-menu-delete');
  const historyPanel = document.getElementById('ai-assistant-history-panel');
  const historyToggleButton = document.getElementById('ai-assistant-history-toggle');
  const attachRoot = document.getElementById('ai-assistant-attach');
  const attachToggle = document.getElementById('ai-assistant-attach-toggle');
  const attachMenu = document.getElementById('ai-assistant-attach-menu');
  const attachFileButton = document.getElementById('ai-assistant-attach-file');
  const attachDriveButton = document.getElementById('ai-assistant-attach-drive');
  const voiceSelect = document.getElementById('ai-assistant-voice-select');
  const micButton = document.getElementById('ai-assistant-mic');
  const ttsButton = document.getElementById('ai-assistant-tts');
  const webSearchButton = document.getElementById('ai-assistant-web-search');
  const stopButton = document.getElementById('ai-assistant-stop');
  const assistantSendButton = document.querySelector('#ai-assistant-form .ai-assistant-send-btn');
  let fileInput = document.getElementById('ai-assistant-file-input');
  let chatHistory = [];
  let sourcesPanelMessageCounter = 0;
  const sourcesPanelPayloadByMessageId = new Map();
  let sessionsState = { activeSessionId: '', sessions: [] };
  let projectsState = { activeProjectId: '', projects: [] };
  let assistantSettingsState = {};
  let activeProjectTab = 'conversations';
  let areProjectsCollapsed = false;
  let areRecentChatsCollapsed = false;
  let pendingFileContext = '';
  let pendingFileNames = [];
  let pendingFileContextBlocks = [];
  let pendingUploadMetadata = [];
  let pendingAttachmentPreviews = [];
  const pendingAttachmentFiles = new Map();
  let pendingLibraryDocumentNames = [];
  let pendingVisionAttachments = [];
  let driveAccessToken = '';
  let pickerReadyPromise = null;
  let identityReadyPromise = null;
  let driveTokenClient = null;
  let isVoiceOutputEnabled = true;
  // Reglages "Parametres IA" (profile.html#ai-settings) qui influencent le
  // comportement client, au-dela de la seule voix de synthese (aiVoice, deja
  // geree via getStoredVoicePreference). Valeurs par defaut alignees sur
  // DEFAULT_ASSISTANT_PREFERENCES (scripts/dbs-auth.js) ; ecrasees par
  // applyAssistantUiPreferences() des que DBSAuth est disponible.
  let voiceLanguagePreference = 'auto';
  let showSourcesPreferenceEnabled = true;
  let isListening = false;
  let activeAssistantRequestController = null;
  let activeContextSessionId = '';
  let activeContextProjectId = '';
  let isSidebarResizing = false;
  let isLibraryImportMode = false;
  let pendingKnowledgeImportProjectId = null;
  let isLibraryViewOpen = false;
  let activeLibraryMenuDocId = '';
  let activePreviewDocId = '';
  let activeLibraryStatus = '';
  let knowledgeLibraryDbPromise = null;
  const knowledgeOriginalFileMemoryStore = new Map();
  let libraryLayoutMode = 'grid';
  let sidebarResizeStartX = 0;
  let sidebarResizeStartWidth = 0;
  let knowledgeLibrary = { version: 1, documents: [] };
  let availableTtsVoices = [];
  let activeSpeechTracking = null;
  let speechTrackingToken = 0;
  const selectedTtsVoices = { fr: null, en: null };
  const voicePreferenceStorageKey = 'ai_assistant_voice_pref_v1';

  const preferredVoiceNames = {
    fr: ['Aurelie', 'Amelie', 'Virginie', 'Marie', 'Thomas'],
    en: ['Samantha', 'Karen', 'Allison', 'Ava', 'Serena', 'Moira', 'Daniel']
  };
  // ── Cloisonnement du stockage par compte ─────────────────────────────────
  // localStorage est commun a TOUS les comptes d'un meme navigateur. Ces cles
  // etaient des constantes globales et rien ne les effacait a la deconnexion :
  // la personne qui se connectait ensuite, meme avec une autre adresse, lisait
  // les conversations, les projets, les documents et le profil du precedent.
  // La connexion protegeait l'acces au chat, jamais les donnees.
  //
  // Chaque cle porteuse de donnees personnelles est donc suffixee par
  // l'identite servie par DBSAuth (source de verite serveur : /auth/me).
  // Les cles purement cosmetiques (position/taille du panneau, largeur de
  // l'historique, layout de la bibliotheque, debug) restent communes : elles ne
  // contiennent aucune donnee personnelle et suivent l'appareil, pas le compte.
  const personalStorageKeys = Object.freeze({
    conversations: 'ai_assistant_conversations_v1',
    conversationsCorrupt: 'ai_assistant_conversations_corrupt_v1',
    knowledgeLibrary: 'ai_assistant_knowledge_library_v1',
    projects: 'ai_assistant_projects_v1',
    settings: 'ai_assistant_settings_v3'
  });

  const anonymousStorageScope = 'anonymous';

  function currentStorageScope() {
    try {
      const user = window.DBSAuth?.getCachedUser?.();
      const identity = String(user?.id || user?.email || '').trim().toLowerCase();
      return identity ? identity.replace(/[^a-z0-9@._-]+/g, '_') : anonymousStorageScope;
    } catch (error) {
      return anonymousStorageScope;
    }
  }

  let storageScope = currentStorageScope();

  let conversationStorageKey;
  let conversationCorruptStorageKey;
  let knowledgeLibraryStorageKey;
  let projectsStorageKey;
  let settingsStorageKey;

  function applyStorageScope() {
    conversationStorageKey = `${personalStorageKeys.conversations}::${storageScope}`;
    conversationCorruptStorageKey = `${personalStorageKeys.conversationsCorrupt}::${storageScope}`;
    knowledgeLibraryStorageKey = `${personalStorageKeys.knowledgeLibrary}::${storageScope}`;
    projectsStorageKey = `${personalStorageKeys.projects}::${storageScope}`;
    settingsStorageKey = `${personalStorageKeys.settings}::${storageScope}`;
  }

  // Donnees ecrites avant le cloisonnement : elles n'ont aucun proprietaire
  // enregistre, le code ne peut pas savoir qui les a creees. localStorage etant
  // propre a chaque navigateur, elles ont ete ecrites par la personne qui
  // l'utilise : on les rattache au premier compte qui s'y connecte, une seule
  // fois (la cle globale est ensuite supprimee). Jamais vers le scope anonyme,
  // sinon un simple visiteur non connecte les recupererait.
  function migrateLegacyStorageIntoScope() {
    if (storageScope === anonymousStorageScope) return;
    Object.values(personalStorageKeys).forEach((legacyKey) => {
      try {
        const legacyValue = localStorage.getItem(legacyKey);
        if (legacyValue === null) return;
        const scopedKey = `${legacyKey}::${storageScope}`;
        if (localStorage.getItem(scopedKey) === null) localStorage.setItem(scopedKey, legacyValue);
        localStorage.removeItem(legacyKey);
      } catch (error) { /* no-op */ }
    });
  }

  applyStorageScope();
  migrateLegacyStorageIntoScope();

  // Un changement de compte doit relire tout l'etat depuis le nouveau
  // namespace : les cles seules ne suffisent pas, l'etat deja charge en memoire
  // (et affiche) resterait celui du compte precedent.
  //
  // Enregistre ICI volontairement, et non a l'initialisation en bas de fichier :
  // les ecouteurs 'dbs-auth-changed' se declenchent dans leur ordre
  // d'enregistrement, et celui qui ouvre le panneau sur chat.html est declare
  // plus bas. En passant en premier, on garantit que le panneau ne s'ouvre
  // jamais sur les donnees du precedent utilisateur, meme brievement.
  //
  // Couvre aussi la deconnexion (scope -> anonymous) : le panneau retombe alors
  // sur une conversation vierge au lieu de laisser celle du compte quitte.
  document.addEventListener('dbs-auth-changed', () => {
    const previousScope = storageScope;
    storageScope = currentStorageScope();
    if (storageScope === previousScope) {
      // Meme compte (ou meme visiteur anonyme) : rien a recharger, mais l'auth
      // vient peut-etre seulement d'etre confirmee (hydratation asynchrone au
      // chargement de page) -> tenter quand meme une synchro.
      syncAllNow();
      restartSyncPolling();
      return;
    }
    applyStorageScope();
    migrateLegacyStorageIntoScope();
    try {
      loadProjectsState();
      loadAssistantSettingsState();
      loadKnowledgeLibrary();
      ensureSessionState();
      ensureProjectLinks();
      renderSessionOptions();
      renderProjectList();
      renderCurrentConversation();
      lastConversationPushAt = 0;
      lastProjectPushAt = 0;
      lastDocumentPushAt = 0;
      reloadPendingDeletedSessionIds();
      reloadPendingDeletedProjectIds();
      reloadPendingDeletedDocumentIds();
      reloadKnownSyncedSessionIds();
      reloadKnownSyncedProjectIds();
      reloadKnownSyncedDocumentIds();
      syncAllNow();
      restartSyncPolling();
    } catch (error) {
      assistantLog('warn', 'storage_scope_reload_failed', { reason: error?.message || 'scope_reload_failed' });
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      syncAllNow();
      restartSyncPolling();
    } else {
      stopSyncPolling();
    }
  });

  // Synchro quasi temps-reel sans rechargement de page : tant que l'onglet
  // est visible et l'utilisateur connecte, on re-interroge le serveur a
  // intervalle regulier (suppressions, renommages ou nouveaux elements faits
  // sur un autre appareil doivent apparaitre ici sans F5). S'arrete des que
  // l'onglet passe en arriere-plan (voir visibilitychange ci-dessus) pour ne
  // pas consommer de requetes inutiles.
  const SYNC_POLL_INTERVAL_MS = 20000;
  let syncPollTimer = null;

  function stopSyncPolling() {
    window.clearInterval(syncPollTimer);
    syncPollTimer = null;
  }

  function restartSyncPolling() {
    stopSyncPolling();
    if (!canSyncWithServer() || document.visibilityState !== 'visible') return;
    syncPollTimer = window.setInterval(() => {
      if (document.visibilityState === 'visible' && canSyncWithServer()) syncAllNow();
    }, SYNC_POLL_INTERVAL_MS);
  }

  const panelPositionStorageKey = 'ai_assistant_panel_position_v1';
  const panelSizeStorageKey = 'ai_assistant_panel_size_v1';
  const historyPanelStorageKey = 'ai_assistant_history_panel_open_v1';
  const historyPanelWidthStorageKey = 'ai_assistant_history_panel_width_v1';
  const knowledgeLibraryLayoutStorageKey = 'ai_assistant_library_layout_v1';
  const sidebarProjectsCollapsedStorageKey = 'dbs_sidebar_projects_collapsed';
  const sidebarRecentChatsCollapsedStorageKey = 'dbs_sidebar_recent_chats_collapsed';
  const knowledgeLibraryDbName = 'digital_blue_skye_ai_library_v1';
  const knowledgeLibraryFileStoreName = 'original_files';
  const assistantDebugStorageKey = 'ai_assistant_debug';
  const maxStoredSessions = 20;
  const maxStoredMessagesPerSession = 40;
  const maxStoredMessageLength = 8000;
  const maxConversationSummaryLength = 1800;
  // Aligne sur normalizeHistory() cote Worker (20 messages max envoyes a l'API).
  const apiHistoryWindow = 20;
  // Plafond large (tous formats confondus) : ce n'est plus une limite a 10, le
  // vrai garde-fou est la capacite du stockage local.
  const maxKnowledgeDocuments = 200;
  const maxKnowledgeCharsPerDocument = 250000;
  const maxKnowledgeChunksPerDocument = 140;
  const knowledgeChunkSize = 2200;
  const knowledgeChunkOverlap = 180;
  const maxRetrievedKnowledgeChunks = 8;
  const maxStoredMediaDataUrlLength = 1500000;
  const maxProjectIconDataUrlLength = 2000000;
  const libraryImagePreviewSize = 720;
  const libraryDocumentPreviewSize = 760;
  const libraryPreviewVersion = 3;
  const legacySeededProjectIds = new Set(['safe', 'digital-blue-skye', 'openclassrooms', 'personnel']);
  function isAssistantDebugEnabled() {
    try { return localStorage.getItem(assistantDebugStorageKey) === 'true'; } catch (error) { return false; }
  }

  try {
    const storedLibraryLayout = localStorage.getItem(knowledgeLibraryLayoutStorageKey);
    if (storedLibraryLayout === 'list') libraryLayoutMode = 'list';
  } catch (error) {}

  function assistantLog(level, eventName, details = {}) {
    if (!isAssistantDebugEnabled() && level !== 'warn' && level !== 'error') return;
    const logger = typeof console?.[level] === 'function' ? console[level] : console.log;
    logger.call(console, '[Digital Blue Skye AI]', eventName, {
      at: new Date().toISOString(),
      ...details
    });
  }

  function setAssistantPanelOpen(open) {
    if (!panel) return;
    panel.classList.toggle('is-open', open);
    panel.setAttribute('aria-hidden', String(!open));
    if (launcherButton) {
      launcherButton.classList.toggle('is-panel-open', open);
      launcherButton.setAttribute('aria-expanded', String(open));
    }
    const collapseHandle = document.getElementById('ai-assistant-collapse-handle');
    if (collapseHandle) {
      collapseHandle.classList.toggle('is-panel-open', open);
    }
  }

  function getDefaultHistoryPanelOpen() {
    try {
      const saved = localStorage.getItem(historyPanelStorageKey);
      if (saved === 'true') return true;
      if (saved === 'false') return false;
    } catch (error) {
      // Ignore storage restrictions and fall back to viewport defaults.
    }
    return window.matchMedia('(min-width: 769px)').matches;
  }

  // En dessous de cette largeur de panneau, rail + historique + Sources +
  // colonne de lecture ne tiennent pas ensemble : on garde alors un seul
  // panneau lateral ouvert a la fois (l'ouverture de l'un ferme l'autre),
  // comme ChatGPT sur les fenetres etroites.
  function panelsMustBeExclusive() {
    const width = panel?.getBoundingClientRect().width || 0;
    return width > 0 && width < 1180;
  }

  function setHistoryPanelOpen(open, persist = true) {
    if (!panel || !historyToggleButton) return;
    if (open && panelsMustBeExclusive() && panel.classList.contains('has-sources-open')) {
      closeSourcesPanel();
    }
    panel.classList.toggle('has-history-open', open);
    historyToggleButton.classList.toggle('is-active', open);
    historyToggleButton.setAttribute('aria-expanded', String(open));
    historyToggleButton.title = i18n.historyToggle;
    historyToggleButton.setAttribute('aria-label', i18n.historyToggle);
    if (historyPanel) historyPanel.setAttribute('aria-hidden', String(!open));
    if (persist) {
      try { localStorage.setItem(historyPanelStorageKey, String(open)); } catch (error) { /* noop */ }
    }
    window.setTimeout(updateScrollBottomButton, 220);
  }

  function clampHistoryPanelWidth(width) {
    const panelWidth = panel?.getBoundingClientRect().width || window.innerWidth || 940;
    const isNarrow = panelWidth < 760;
    const min = isNarrow ? 228 : 252;
    const max = isNarrow
      ? Math.min(340, Math.max(min, panelWidth * 0.9))
      : Math.min(440, Math.max(min, panelWidth - 420));
    const parsed = Number(width);
    if (!Number.isFinite(parsed)) return Math.min(Math.max(isNarrow ? 292 : 318, min), max);
    return Math.min(Math.max(parsed, min), max);
  }

  function getStoredHistoryPanelWidth() {
    try {
      const saved = Number(localStorage.getItem(historyPanelWidthStorageKey));
      return Number.isFinite(saved) ? saved : null;
    } catch (error) {
      return null;
    }
  }

  function setHistoryPanelWidth(width, persist = true) {
    if (!panel) return;
    const next = clampHistoryPanelWidth(width);
    panel.style.setProperty('--ai-history-width', `${Math.round(next)}px`);
    if (persist) {
      try { localStorage.setItem(historyPanelWidthStorageKey, String(Math.round(next))); } catch (error) { /* noop */ }
    }
    window.setTimeout(updateScrollBottomButton, 0);
  }

  function readBooleanStorage(key, fallback = false) {
    try {
      const saved = localStorage.getItem(key);
      if (saved === 'true') return true;
      if (saved === 'false') return false;
    } catch (error) {
      // Ignore storage restrictions.
    }
    return fallback;
  }

  function persistBooleanStorage(key, value) {
    try { localStorage.setItem(key, String(Boolean(value))); } catch (error) { /* noop */ }
  }

  function applySidebarSectionState() {
    if (projectsSection) projectsSection.classList.toggle('is-collapsed', areProjectsCollapsed);
    if (projectList) projectList.setAttribute('aria-hidden', String(areProjectsCollapsed));
    if (projectsToggleButton) projectsToggleButton.setAttribute('aria-expanded', String(!areProjectsCollapsed));
    if (recentSection) recentSection.classList.toggle('is-collapsed', areRecentChatsCollapsed);
    if (sessionList) sessionList.setAttribute('aria-hidden', String(areRecentChatsCollapsed));
    if (recentToggleButton) recentToggleButton.setAttribute('aria-expanded', String(!areRecentChatsCollapsed));
  }

  function setSidebarSectionCollapsed(section, collapsed, persist = true) {
    if (section === 'projects') {
      areProjectsCollapsed = Boolean(collapsed);
      if (persist) persistBooleanStorage(sidebarProjectsCollapsedStorageKey, areProjectsCollapsed);
    } else if (section === 'recent') {
      areRecentChatsCollapsed = Boolean(collapsed);
      if (persist) persistBooleanStorage(sidebarRecentChatsCollapsedStorageKey, areRecentChatsCollapsed);
    }
    applySidebarSectionState();
  }

  function loadSidebarSectionState() {
    areProjectsCollapsed = readBooleanStorage(sidebarProjectsCollapsedStorageKey, false);
    areRecentChatsCollapsed = readBooleanStorage(sidebarRecentChatsCollapsedStorageKey, false);
    applySidebarSectionState();
  }

  function normalizeTasks(tasks) {
    return (Array.isArray(tasks) ? tasks : [])
      .map((task) => ({
        title: String(task?.title || '').trim().slice(0, 200),
        detail: String(task?.detail || '').slice(0, 500),
        done: Boolean(task?.done)
      }))
      .filter((task) => task.title)
      .slice(0, 100);
  }

  function normalizeProject(project, fallback = {}) {
    const base = { ...fallback, ...(project || {}) };
    const now = Date.now();
    return {
      id: String(base.id || buildProjectId(base.name || 'project')).slice(0, 80),
      name: String(base.name || 'Projet').replace(/\s+/g, ' ').trim().slice(0, 80) || 'Projet',
      description: String(base.description || '').trim().slice(0, 5000),
      icon: cleanProjectIcon(base.icon || String(base.name || 'P').charAt(0)) || 'P',
      iconImage: cleanProjectIconImage(base.iconImage),
      color: /^#[0-9a-f]{6}$/i.test(String(base.color || '')) ? String(base.color) : '#79e6ff',
      createdAt: Number(base.createdAt) || now,
      updatedAt: Number(base.updatedAt) || Number(base.createdAt) || now,
      memory: String(base.memory || '').slice(0, 10000),
      ragScope: ['project', 'multi_project', 'library'].includes(base.ragScope) ? base.ragScope : 'project',
      ragProjectIds: Array.isArray(base.ragProjectIds) ? base.ragProjectIds.map(String).slice(0, 12) : [],
      ragEnabled: base.ragEnabled !== false,
      ragMaxPassages: [3, 5, 8].includes(Number(base.ragMaxPassages)) ? Number(base.ragMaxPassages) : 5,
      ragUseGlobalLibrary: Boolean(base.ragUseGlobalLibrary),
      ragCitations: base.ragCitations !== false,
      tasks: normalizeTasks(base.tasks)
    };
  }

  function buildProjectId(name) {
    const slug = String(name || 'project')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 42) || 'project';
    return `p_${slug}_${Date.now().toString(36).slice(-5)}`;
  }

  function loadProjectsState() {
    let storedProjects = [];
    let activeProjectId = '';
    let removedLegacyProjects = false;
    try {
      const raw = localStorage.getItem(projectsStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed?.projects)) {
          storedProjects = parsed.projects.filter((project) => !legacySeededProjectIds.has(String(project?.id || '')));
          removedLegacyProjects = storedProjects.length !== parsed.projects.length;
        }
        if (typeof parsed?.activeProjectId === 'string') activeProjectId = parsed.activeProjectId;
      }
    } catch (error) {
      assistantLog('warn', 'projects_load_failed', { reason: error?.message || 'invalid_project_storage' });
    }
    const byId = new Map();
    storedProjects.forEach((project) => {
      const normalized = normalizeProject(project);
      byId.set(normalized.id, normalized);
    });
    const projects = Array.from(byId.values());
    if (!projects.some((project) => project.id === activeProjectId)) activeProjectId = projects[0]?.id || '';
    projectsState = { activeProjectId, projects };
    if (removedLegacyProjects) saveProjectsState();
  }

  function saveProjectsState() {
    try {
      const projects = (projectsState.projects || []).map((project) => normalizeProject(project));
      const activeProjectId = projects.some((project) => project.id === projectsState.activeProjectId)
        ? projectsState.activeProjectId
        : projects[0]?.id || '';
      projectsState = {
        activeProjectId,
        projects
      };
      localStorage.setItem(projectsStorageKey, JSON.stringify({ version: 1, savedAt: new Date().toISOString(), ...projectsState }));
    } catch (error) {
      assistantLog('warn', 'projects_save_failed', { reason: error?.message || 'local_storage_unavailable' });
    }
    scheduleProjectSync();
  }

  function loadAssistantSettingsState() {
    const defaults = {
      profile: { name: '', email: '', avatar: '', language: currentLanguage, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Paris' },
      ai: { defaultModel: 'auto', preferredProvider: 'OpenRouter', automaticFallback: true },
      web: { tavilyEnabled: true, economyMode: true, expertMode: false, maxResults: 3 },
      documents: { maxSizeMb: 20, chunking: 'auto', automaticIndexing: true, automaticRag: true, ragMaxPassages: 5, ragUseGlobalLibrary: false, ragCitations: true },
      appearance: { theme: document.documentElement.dataset.theme || 'digital-blue-skye' },
      data: { lastExportAt: '', lastProjectExportAt: '', lastBackupAt: '', lastRestoreAt: '' }
    };
    try {
      const raw = localStorage.getItem(settingsStorageKey);
      const parsed = raw ? JSON.parse(raw) : {};
      assistantSettingsState = {
        profile: { ...defaults.profile, ...(parsed.profile || {}) },
        ai: { ...defaults.ai, ...(parsed.ai || {}) },
        web: { ...defaults.web, ...(parsed.web || {}) },
        documents: { ...defaults.documents, ...(parsed.documents || {}) },
        appearance: { ...defaults.appearance, ...(parsed.appearance || {}) },
        data: { ...defaults.data, ...(parsed.data || {}) }
      };
    } catch (error) {
      assistantLog('warn', 'settings_load_failed', { reason: error?.message || 'invalid_settings_storage' });
      assistantSettingsState = defaults;
    }
  }

  function saveAssistantSettingsState() {
    try {
      localStorage.setItem(settingsStorageKey, JSON.stringify({ version: 3, savedAt: new Date().toISOString(), ...assistantSettingsState }));
    } catch (error) {
      assistantLog('warn', 'settings_save_failed', { reason: error?.message || 'local_storage_unavailable' });
    }
  }

  function getProjectById(projectId) {
    return (projectsState.projects || []).find((project) => project.id === projectId) || null;
  }

  function getActiveProject() {
    return getProjectById(projectsState.activeProjectId) || projectsState.projects[0] || null;
  }

  function getProjectName(projectId) {
    return getProjectById(projectId)?.name || 'Aucun projet';
  }

  // Image importée, ou adresse d'un sticker, d'un GIF (KLIPY) ou d'un emoji animé (Noto).
  function cleanProjectIconImage(value) {
    const image = String(value || '');
    if (image.startsWith('data:image/')) return image.length <= maxProjectIconDataUrlLength ? image : '';
    const allowed = /^https:\/\/(static\d?\.klipy\.com?\/[^\s"'<>\\]+|fonts\.gstatic\.com\/s\/e\/notoemoji\/latest\/[0-9a-f_]+\/512\.webp)$/;
    return image.length <= 300 && allowed.test(image) ? image : '';
  }

  // Deux lettres au plus, ou un seul emoji entier (certains comptent plusieurs caractères).
  function cleanProjectIcon(value) {
    const text = String(value || '').trim();
    const symbols = window.Intl?.Segmenter
      ? Array.from(new Intl.Segmenter().segment(text), (part) => part.segment)
      : Array.from(text);
    const letters = symbols.slice(0, 2).every((symbol) => symbol.length === 1);
    return symbols.slice(0, letters ? 2 : 1).join('').slice(0, 16).toUpperCase();
  }

  function renderProjectIcon(project, container) {
    if (!container) return;
    container.innerHTML = '';
    container.style.setProperty('--project-color', project?.color || '#79e6ff');
    if (project?.iconImage) {
      const image = document.createElement('img');
      image.src = project.iconImage;
      image.alt = '';
      image.loading = 'lazy';
      image.onerror = () => {
        container.innerHTML = '';
        container.textContent = project.icon || project.name?.charAt(0) || 'P';
      };
      container.appendChild(image);
      return;
    }
    container.textContent = project?.icon || project?.name?.charAt(0) || 'P';
  }

  function getSessionProjectId(session) {
    return getProjectById(session?.projectId)?.id || null;
  }

  function normalizeDocumentProjectIds(doc) {
    const ids = new Set();
    if (Array.isArray(doc?.projectIds)) {
      doc.projectIds.forEach((id) => {
        const project = getProjectById(id);
        if (project) ids.add(project.id);
      });
    }
    const project = getProjectById(doc?.projectId);
    if (project) ids.add(project.id);
    return Array.from(ids);
  }

  function getDocumentProjectIds(doc) {
    return normalizeDocumentProjectIds(doc);
  }

  function getDocumentProjectId(doc) {
    return getDocumentProjectIds(doc)[0] || null;
  }

  function isDocumentLinkedToProject(doc, projectId) {
    return Boolean(projectId) && getDocumentProjectIds(doc).includes(projectId);
  }

  function attachDocumentToProject(doc, projectId) {
    const project = getProjectById(projectId);
    if (!doc || !project) return false;
    const previousProjectId = getDocumentProjectId(doc);
    const ids = new Set(getDocumentProjectIds(doc));
    ids.add(project.id);
    doc.projectIds = Array.from(ids);
    doc.projectId = doc.projectIds[0] || null;
    doc.updatedAt = Date.now();
    syncDocumentIndexProject(doc, previousProjectId);
    return true;
  }

  function detachDocumentFromProject(doc, projectId) {
    if (!doc || !projectId) return false;
    const previousProjectId = getDocumentProjectId(doc);
    const ids = getDocumentProjectIds(doc).filter((id) => id !== projectId);
    doc.projectIds = ids;
    doc.projectId = ids[0] || null;
    doc.updatedAt = Date.now();
    syncDocumentIndexProject(doc, previousProjectId);
    return true;
  }

  // La recherche serveur filtre sur le projet enregistré à l'indexation.
  function syncDocumentIndexProject(doc, previousProjectId) {
    if (getDocumentProjectId(doc) !== previousProjectId) indexDocumentRemotely(doc);
  }

  function ensureProjectLinks() {
    let sessionsChanged = false;
    (sessionsState.sessions || []).forEach((session) => {
      if (session.projectId && !getProjectById(session.projectId)) {
        session.projectId = null;
        sessionsChanged = true;
      }
    });
    let libraryChanged = false;
    (knowledgeLibrary.documents || []).forEach((doc) => {
      const ids = getDocumentProjectIds(doc);
      if (doc.projectId !== (ids[0] || null) || JSON.stringify(doc.projectIds || []) !== JSON.stringify(ids)) {
        doc.projectIds = ids;
        doc.projectId = ids[0] || null;
        libraryChanged = true;
      }
    });
    if (sessionsChanged) saveSessionsState();
    if (libraryChanged) saveKnowledgeLibrary();
  }

  function formatProjectDate(value) {
    const date = new Date(value || Date.now());
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString(currentLanguage === 'en' ? 'en-US' : 'fr-FR', { day: '2-digit', month: 'short' });
  }

  function getProjectStats(projectId) {
    const sessions = (sessionsState.sessions || []).filter((session) => getSessionProjectId(session) === projectId);
    const docs = (knowledgeLibrary.documents || []).filter((doc) => isDocumentLinkedToProject(doc, projectId));
    const chunkCount = docs.reduce((sum, doc) => sum + getKnowledgeDocChunks(doc).length, 0);
    const indexedSize = docs.reduce((sum, doc) => sum + (Number(doc.textLength) || 0), 0);
    const latestSession = sessions.reduce((latest, session) => Math.max(latest, Number(session.updatedAt) || 0), 0);
    const latestDoc = docs.reduce((latest, doc) => Math.max(latest, Number(doc.importedAt) || 0), 0);
    return {
      conversations: sessions.length,
      documents: docs.length,
      chunks: chunkCount,
      indexedSize,
      lastActivity: Math.max(latestSession, latestDoc)
    };
  }

  function countProjectMemories(project) {
    return normalizeSessionSummary(project?.memory).length ? 1 : 0;
  }

  function openProject(projectId) {
    if (!getProjectById(projectId)) return;
    projectsState.activeProjectId = projectId;
    saveProjectsState();
    setHistoryPanelOpen(true);
    setWorkspaceView('project');
    // Sur mobile (rail/contenu exclusifs) : refermer le rail pour laisser la
    // pleine largeur a la page projet, comme pour une nouvelle conversation
    // (voir createNewSession) - sinon le rail reste affiche par-dessus.
    if (panelsMustBeExclusive() && panel?.classList.contains('has-history-open')) {
      setHistoryPanelOpen(false, false);
    }
  }

  function focusProjectRagSettings() {
    const target = projectContent?.querySelector?.('#project-rag-settings')
      || projectContent?.querySelector?.('[data-project-rag-settings]');
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const firstControl = target.querySelector('input, select, textarea, button');
    window.setTimeout(() => {
      try { (firstControl || target).focus({ preventScroll: true }); } catch (_) { /* no-op */ }
    }, 180);
  }

  function navigateToProjectTab(tabName = 'settings', options = {}) {
    const project = getActiveProject();
    if (!project) {
      if (settingsSections) {
        showAssistantFeedback(
          currentLanguage === 'en'
            ? 'No active project. Create or select a project to configure RAG.'
            : 'Aucun projet actif. Créez ou sélectionnez un projet pour régler le RAG.',
          'error'
        );
      }
      setWorkspaceView('project');
      return false;
    }
    projectsState.activeProjectId = project.id;
    activeProjectTab = tabName === 'documents' ? 'sources' : tabName;
    saveProjectsState();
    setHistoryPanelOpen(true);
    setWorkspaceView('project');
    if (options.focusRag) window.setTimeout(focusProjectRagSettings, 80);
    return true;
  }

  async function renameProject(projectId) {
    const project = getProjectById(projectId);
    if (!project) return;
    const en = currentLanguage === 'en';
    const cleanName = await window.DBSDialog?.prompt({
      title: en ? 'Rename project' : 'Renommer le projet',
      label: en ? 'Project name' : 'Nom du projet',
      value: project.name,
      maxLength: 80
    });
    if (!cleanName) return;
    project.name = cleanName;
    project.icon = project.icon || cleanName.charAt(0).toUpperCase();
    project.updatedAt = Date.now();
    saveProjectsState();
    renderProjectList();
    if (project.id === projectsState.activeProjectId) renderProjectWorkspace();
  }

  function duplicateProject(projectId) {
    const project = getProjectById(projectId);
    if (!project) return;
    const duplicate = normalizeProject({
      ...project,
      id: buildProjectId(`${project.name}-copy`),
      name: `${project.name} copie`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      memory: project.memory || '',
      ragProjectIds: [...(project.ragProjectIds || [])]
    });
    projectsState.projects.unshift(duplicate);
    projectsState.activeProjectId = duplicate.id;
    saveProjectsState();
    setWorkspaceView('project');
    renderProjectList();
  }

  function createProjectWithName(rawName) {
    const cleanName = String(rawName || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    if (!cleanName) return false;
    const project = normalizeProject({
      id: buildProjectId(cleanName),
      name: cleanName,
      description: '',
      icon: cleanName.charAt(0).toUpperCase(),
      color: '#79e6ff',
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
    projectsState.projects.unshift(project);
    projectsState.activeProjectId = project.id;
    saveProjectsState();
    setHistoryPanelOpen(true);
    setWorkspaceView('project');
    renderProjectList();
    return true;
  }

  // Remplace la window.prompt native par une modale custom (facon ChatGPT).
  function createProjectFromPrompt() {
    openProjectModal();
  }

  function getProjectExportDateStamp() {
    return new Date().toISOString().slice(0, 10);
  }

  function downloadTextFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
    downloadBlob(new Blob([String(content || '')], { type: mimeType }), filename);
  }

  function downloadBlobFile(filename, blob) {
    downloadBlob(blob, filename);
  }

  function slugifyFilename(value, fallback = 'file') {
    return slugifyDocumentTitle(String(value || fallback)).replace(/^-+|-+$/g, '') || fallback;
  }

  function getProjectDocuments(projectId) {
    return (knowledgeLibrary.documents || []).filter((doc) => isDocumentLinkedToProject(doc, projectId));
  }

  function getProjectConversations(projectId) {
    return (sessionsState.sessions || []).filter((session) => getSessionProjectId(session) === projectId);
  }

  function buildProjectExportPayload(projectId) {
    const project = getProjectById(projectId);
    if (!project) return null;
    const stats = getProjectStats(projectId);
    return {
      exportVersion: 1,
      exportedAt: new Date().toISOString(),
      project,
      stats: { ...stats, memories: countProjectMemories(project) },
      conversations: getProjectConversations(projectId),
      documents: getProjectDocuments(projectId).map((doc) => ({
        id: doc.id,
        name: doc.name,
        type: doc.type,
        kind: doc.kind,
        size: doc.size,
        projectId: getDocumentProjectId(doc),
        projectIds: getDocumentProjectIds(doc),
        textLength: doc.textLength,
        chunks: getKnowledgeDocChunks(doc).length,
        hasOriginalFile: Boolean(doc.hasOriginalFile),
        hasExtractedText: Boolean(getKnowledgeDocChunks(doc).length),
        importedAt: doc.importedAt
      })),
      rag: {
        scope: project.ragScope || 'project',
        projectIds: [project.id, ...(project.ragProjectIds || [])]
      }
    };
  }

  function downloadProjectJson(projectId) {
    const payload = buildProjectExportPayload(projectId);
    if (!payload) return;
    downloadTextFile(
      `digital-blue-skye-project-export-${getProjectExportDateStamp()}.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
  }

  function getProjectRagScopeLabel(scope) {
    if (scope === 'library') return 'Toute la bibliotheque';
    if (scope === 'multi_project') return 'Plusieurs projets';
    return 'Projet courant';
  }

  function buildProjectHtmlReport(projectId) {
    const payload = buildProjectExportPayload(projectId);
    if (!payload) return;
    const { project, stats, conversations, documents, rag, exportedAt } = payload;
    const conversationRows = conversations.length
      ? conversations.map((session) => `<tr><td>${escapeHtml(getSessionDisplayTitle(session))}</td><td>${normalizeHistory(session.history).length}</td><td>${escapeHtml(formatProjectDate(session.updatedAt))}</td></tr>`).join('')
      : '<tr><td colspan="3">Aucune conversation associee.</td></tr>';
    const documentRows = documents.length
      ? documents.map((doc) => `<tr><td>${escapeHtml(doc.name)}</td><td>${escapeHtml(doc.type)}</td><td>${doc.chunks}</td><td>${escapeHtml(fileSizeLabel(doc.size))}</td></tr>`).join('')
      : '<tr><td colspan="4">Aucun document associe.</td></tr>';
    const nextSteps = [
      'Verifier que la mémoire projet resume les objectifs et contraintes actuels.',
      'Importer ou rattacher les documents sources manquants.',
      'Utiliser le perimetre RAG adapte avant les prochaines analyses.',
      'Exporter regulierement le projet pour archivage ou partage.'
    ];
    return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(project.name)} - Rapport Digital Blue Skye AI</title>
  <style>
    :root { color-scheme: dark; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    body { background: radial-gradient(circle at 18% 0%, rgb(121 230 255 / 18%), transparent 30%), radial-gradient(circle at 82% 8%, rgb(160 110 255 / 20%), transparent 34%), #080a18; color: #f6f7ff; margin: 0; padding: 32px; }
    main { margin: 0 auto; max-width: 1040px; }
    header { border: 1px solid rgb(255 255 255 / 14%); border-radius: 18px; background: linear-gradient(180deg, rgb(255 255 255 / 10%), rgb(255 255 255 / 5%)); box-shadow: 0 22px 70px rgb(0 0 0 / 35%); padding: 28px; }
    h1 { font-size: clamp(2rem, 5vw, 4rem); line-height: 1; margin: 0 0 12px; }
    h2 { color: #9ee8ff; font-size: 1.1rem; margin: 0 0 14px; }
    p { color: rgb(235 240 255 / 76%); line-height: 1.6; }
    .grid { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); margin: 22px 0; }
    .card, section { border: 1px solid rgb(255 255 255 / 12%); border-radius: 14px; background: rgb(255 255 255 / 7%); padding: 18px; }
    .card span { color: rgb(235 240 255 / 58%); display: block; font-size: .78rem; }
    .card strong { display: block; font-size: 1.5rem; margin-top: 6px; }
    section { margin-top: 16px; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border-bottom: 1px solid rgb(255 255 255 / 10%); padding: 10px 8px; text-align: left; vertical-align: top; }
    th { color: #9ee8ff; font-size: .78rem; text-transform: uppercase; }
    ul { color: rgb(235 240 255 / 78%); line-height: 1.65; margin: 0; padding-left: 20px; }
    .meta { color: rgb(235 240 255 / 56%); font-size: .86rem; }
    @media print { body { background: #fff; color: #111827; padding: 0; } header, section, .card { box-shadow: none; border-color: #d5d7e2; } p, ul, .meta { color: #334155; } h2, th { color: #2251c8; } }
    @media (max-width: 680px) { body { padding: 16px; } header, section { padding: 16px; } }
  </style>
</head>
<body>
  <main>
    <header>
      <p class="meta">Digital Blue Skye AI - Export du ${escapeHtml(new Date(exportedAt).toLocaleDateString('fr-FR'))}</p>
      <h1>${escapeHtml(project.name)}</h1>
      <p>${escapeHtml(project.description || 'Aucune description renseignee.')}</p>
      <div class="grid">
        <div class="card"><span>Conversations</span><strong>${stats.conversations}</strong></div>
        <div class="card"><span>Sources</span><strong>${stats.documents}</strong></div>
        <div class="card"><span>Extraits de documents</span><strong>${stats.chunks}</strong></div>
        <div class="card"><span>Perimetre RAG</span><strong>${escapeHtml(getProjectRagScopeLabel(rag.scope))}</strong></div>
      </div>
    </header>
    <section><h2>Mémoire projet</h2><p>${escapeHtml(project.memory || 'Aucune mémoire projet renseignee.')}</p></section>
    <section><h2>Conversations associees</h2><table><thead><tr><th>Conversation</th><th>Messages</th><th>Activite</th></tr></thead><tbody>${conversationRows}</tbody></table></section>
    <section><h2>Sources associees</h2><table><thead><tr><th>Source</th><th>Type</th><th>Extraits</th><th>Taille</th></tr></thead><tbody>${documentRows}</tbody></table></section>
    <section><h2>Prochaines etapes recommandees</h2><ul>${nextSteps.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}</ul></section>
  </main>
</body>
</html>`;
  }

  function buildDocumentExtractMarkdown(document) {
    const chunks = getKnowledgeDocChunks(document);
    const lines = [
      `# ${document?.name || 'Document'}`,
      '',
      `- Document ID: ${document?.id || ''}`,
      `- Type: ${document?.type || document?.kind || 'Document'}`,
      `- Taille: ${fileSizeLabel(document?.size || 0)}`,
      `- Projet IDs: ${getDocumentProjectIds(document).join(', ') || 'aucun'}`,
      `- Extraits : ${chunks.length}`,
      `- Fichier original disponible: ${document?.hasOriginalFile ? 'oui' : 'non'}`,
      '',
      '## Texte extrait',
      ''
    ];
    if (!chunks.length) {
      lines.push('Aucun texte extrait disponible.', '');
    } else {
      chunks.forEach((chunk, index) => {
        lines.push(`### Extrait ${index + 1}`, '', String(chunk || '').trim() || '[extrait vide]', '');
      });
    }
    return lines.join('\n').trim() + '\n';
  }

  function buildProjectDocumentsMetadata(projectId, sourceStatuses = new Map()) {
    return getProjectDocuments(projectId).map((doc) => {
      const chunks = getKnowledgeDocChunks(doc);
      const sourceStatus = sourceStatuses.get(doc.id);
      return {
        id: doc.id,
        name: doc.name,
        type: doc.type,
        size: Number(doc.size) || 0,
        projectId: getDocumentProjectId(doc),
        projectIds: getDocumentProjectIds(doc),
        chunks: chunks.length,
        hasOriginalFile: Boolean(doc.hasOriginalFile),
        hasExtractedText: chunks.length > 0,
        exportStatus: sourceStatus || (doc.hasOriginalFile ? 'source_not_checked' : 'source_unavailable_extracted_text_only')
      };
    });
  }

  function buildRagContextExport(projectId) {
    const project = getProjectById(projectId);
    const docs = getProjectDocuments(projectId);
    const chunks = [];
    docs.forEach((doc) => {
      const docChunks = getKnowledgeDocChunks(doc);
      const ragIndex = normalizeKnowledgeRagIndex(doc.ragIndex, docChunks, doc);
      docChunks.forEach((chunk, index) => {
        chunks.push({
          id: `${doc.id || 'document'}::chunk-${index + 1}`,
          documentId: doc.id,
          documentName: doc.name,
          chunkIndex: index,
          text: chunk,
          locator: ragIndex[index]?.locator || extractKnowledgeChunkLocator(chunk, doc.kind || doc.type, index),
          index: ragIndex[index] || null
        });
      });
    });
    return {
      scope: project?.ragScope || 'project',
      projectId,
      projectName: project?.name || '',
      projectIds: [projectId, ...((project?.ragProjectIds || []).filter(Boolean))],
      documents: docs.map((doc) => ({ id: doc.id, name: doc.name, type: doc.type, chunks: getKnowledgeDocChunks(doc).length })),
      documentIds: docs.map((doc) => doc.id),
      chunks,
      exportedAt: new Date().toISOString(),
      preparedAt: new Date().toISOString(),
      indexType: 'local_keyword_pre_index',
      futureUse: 'Portable context for rebuilding semantic/vector RAG in another AI workspace.'
    };
  }

  function buildProjectReadme(projectId, exportPayload, sourceStatuses = new Map()) {
    const project = exportPayload?.project || getProjectById(projectId);
    const stats = exportPayload?.stats || getProjectStats(projectId);
    const unavailable = Array.from(sourceStatuses.entries()).filter(([, status]) => status !== 'source_included');
    return [
      `Digital Blue Skye AI - Export portable IA`,
      '',
      `Projet: ${project?.name || 'Projet'}`,
      `Description: ${project?.description || 'Non renseignee'}`,
      `Date export: ${exportPayload?.exportedAt || new Date().toISOString()}`,
      '',
      'Statistiques:',
      `- Conversations: ${stats.conversations || 0}`,
      `- Documents: ${stats.documents || 0}`,
      `- Extraits de documents: ${stats.chunks || 0}`,
      `- Perimetre RAG: ${getProjectRagScopeLabel(project?.ragScope || 'project')}`,
      '',
      'Structure du ZIP:',
      '- project-export.json: export technique complet.',
      '- project-report.html: rapport lisible pour consultation humaine.',
      '- conversations/: conversations en Markdown, reutilisables dans un autre chatbot IA.',
      '- documents/: fichiers sources disponibles depuis le navigateur.',
      '- extracted-text/: texte extrait de chaque document.',
      '- documents-metadata.json: inventaire des documents et statut d export.',
      '- rag-context.json: contexte portable pour reconstruire un futur RAG.',
      '',
      'Reutilisation dans un autre chatbot IA:',
      '1. Importez project-report.html pour comprendre le contexte.',
      '2. Ajoutez les fichiers Markdown de conversations/ et extracted-text/ comme documents de contexte.',
      '3. Ajoutez rag-context.json si l outil accepte des donnees structurees.',
      '4. Ajoutez les fichiers de documents/ si presents.',
      '',
      unavailable.length
        ? `Note: ${unavailable.length} fichier(s) source sont absents ou indisponibles. Le texte extrait reste fourni dans extracted-text/.`
        : 'Tous les fichiers sources disponibles cote navigateur ont ete ajoutes quand ils existaient.',
      '',
      'Aucun secret systeme, token ou cle API n est volontairement inclus dans cet export.'
    ].join('\n');
  }

  function downloadProjectHtml(projectId) {
    const html = buildProjectHtmlReport(projectId);
    if (!html) return;
    downloadTextFile(
      `digital-blue-skye-project-report-${getProjectExportDateStamp()}.html`,
      html,
      'text/html;charset=utf-8'
    );
  }

  function openProjectPrintableHtml(html) {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      addMessage('bot', "PDF imprimable : autorisez les popups puis relancez l'export.");
      return;
    }
    printWindow.document.open();
    printWindow.document.write(html.replace('</main>', '<section><h2>PDF imprimable</h2><p>Utilisez Imprimer > Enregistrer en PDF.</p></section></main>'));
    printWindow.document.close();
    printWindow.focus?.();
    window.setTimeout(() => printWindow.print?.(), 500);
  }

  async function exportProjectPdf(projectId) {
    const html = buildProjectHtmlReport(projectId);
    if (!html) return;
    let frame = null;
    try {
      const html2pdf = await ensureHtml2PdfReady();
      frame = document.createElement('iframe');
      frame.style.position = 'fixed';
      frame.style.left = '-9999px';
      frame.style.top = '-9999px';
      frame.style.width = '1024px';
      frame.style.height = '1400px';
      document.body.appendChild(frame);
      frame.contentDocument.open();
      frame.contentDocument.write(html);
      frame.contentDocument.close();
      await new Promise((resolve) => window.setTimeout(resolve, 120));
      await html2pdf()
        .set({
          filename: `digital-blue-skye-project-report-${getProjectExportDateStamp()}.pdf`,
          margin: 8,
          html2canvas: { scale: 2, useCORS: true },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        })
        .from(frame.contentDocument.body)
        .save();
    } catch (error) {
      assistantLog('warn', 'project_pdf_export_fallback', { reason: error?.message || 'html2pdf_unavailable' });
      openProjectPrintableHtml(html);
    } finally {
      frame?.remove?.();
    }
  }

  async function exportProjectZip(projectId) {
    const payload = buildProjectExportPayload(projectId);
    if (!payload) return;
    addMessage('bot', 'Preparation du ZIP...');
    let JSZipCtor = null;
    try {
      JSZipCtor = await loadJsZipLibrary();
    } catch (error) {
      assistantLog('warn', 'project_zip_jszip_unavailable', { reason: error?.message || 'jszip_unavailable' });
      addMessage('bot', 'Impossible de generer le ZIP pour le moment.');
      return;
    }
    try {
      const zip = new JSZipCtor();
      const sourceStatuses = new Map();
      const conversationsFolder = zip.folder('conversations');
      const documentsFolder = zip.folder('documents');
      const extractedTextFolder = zip.folder('extracted-text');
      const project = payload.project;
      const projectDocs = getProjectDocuments(projectId);
      const projectConversations = getProjectConversations(projectId);

      zip.file('project-export.json', JSON.stringify(payload, null, 2));
      zip.file('project-report.html', buildProjectHtmlReport(projectId));
      zip.file('rag-context.json', JSON.stringify(buildRagContextExport(projectId), null, 2));

      projectConversations.forEach((conversation) => {
        const name = slugifyFilename(getSessionDisplayTitle(conversation) || conversation.id, conversation.id || 'conversation');
        conversationsFolder.file(`conversation-${name}.md`, buildConversationMarkdown(conversation, project));
      });

      for (const doc of projectDocs) {
        const name = slugifyFilename(doc.name || doc.id, doc.id || 'document');
        extractedTextFolder.file(`document-${name}.md`, buildDocumentExtractMarkdown(doc));
        try {
          const original = await getKnowledgeOriginalFile(doc);
          if (original?.blob) {
            documentsFolder.file(sanitizeFilename(original.name || doc.name || `${doc.id}.bin`, `${doc.id}.bin`), original.blob);
            sourceStatuses.set(doc.id, 'source_included');
          } else {
            sourceStatuses.set(doc.id, 'source_unavailable_extracted_text_only');
          }
        } catch (error) {
          sourceStatuses.set(doc.id, 'source_error_extracted_text_only');
          assistantLog('warn', 'project_zip_source_file_unavailable', { docId: doc.id, reason: error?.message || 'source_unavailable' });
        }
      }

      zip.file('documents-metadata.json', JSON.stringify(buildProjectDocumentsMetadata(projectId, sourceStatuses), null, 2));
      zip.file('README.txt', buildProjectReadme(projectId, payload, sourceStatuses));

      const blob = await zip.generateAsync({ type: 'blob' });
      downloadBlobFile(`digital-blue-skye-project-portable-ai-${getProjectExportDateStamp()}.zip`, blob);
      const hasPartialSources = Array.from(sourceStatuses.values()).some((status) => status !== 'source_included');
      addMessage('bot', hasPartialSources
        ? 'Export ZIP genere avec certains fichiers sources indisponibles.'
        : 'Export ZIP genere.');
    } catch (error) {
      assistantLog('error', 'project_zip_export_failed', { reason: error?.message || 'zip_export_failed' });
      addMessage('bot', 'Impossible de generer le ZIP pour le moment.');
    }
  }

  function buildProjectShareText(project) {
    const stats = getProjectStats(project.id);
    return [
      'Bonjour,',
      '',
      `Je vous partage le projet "${project.name}" depuis Digital Blue Skye AI.`,
      '',
      'Resume du projet :',
      '',
      `* Description : ${project.description || 'Non renseignee'}`,
      `* Conversations associees : ${stats.conversations}`,
      `* Sources associees : ${stats.documents}`,
      `* Extraits de documents : ${stats.chunks}`,
      `* Perimetre RAG : ${getProjectRagScopeLabel(project.ragScope || 'project')}`,
      '',
      'Ce projet regroupe les elements de travail, documents et conversations utiles a son suivi.',
      '',
      'Cordialement,'
    ].join('\n');
  }

  async function shareProject(projectId) {
    const project = getProjectById(projectId);
    if (!project) return;
    const text = buildProjectShareText(project);
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Projet Digital Blue Skye AI - ${project.name}`,
          text,
          url: window.location.href
        });
        return;
      } catch (error) {
        if (error?.name === 'AbortError') return;
        assistantLog('warn', 'project_share_failed', { reason: error?.message || 'share_failed' });
      }
    }
    const mailto = `mailto:?subject=${encodeURIComponent(`Projet Digital Blue Skye AI - ${project.name}`)}&body=${encodeURIComponent(text)}`;
    window.location.href = mailto;
  }

  function handleProjectExportAction(format, projectId) {
    if (!projectId) return;
    if (format === 'json') downloadProjectJson(projectId);
    else if (format === 'html') downloadProjectHtml(projectId);
    else if (format === 'pdf') exportProjectPdf(projectId);
    else if (format === 'zip') exportProjectZip(projectId);
  }

  function importDocumentToProject(projectId) {
    if (!getProjectById(projectId)) return;
    openAssistantFilePicker(true, projectId);
  }

  // Modale de liaison bibliotheque (remplace l'ancien window.prompt numerote).
  function ensureLibraryLinkModal() {
    if (document.getElementById('ai-assistant-library-link-modal')) return;
    const host = document.getElementById('ai-assistant-panel') || document.body;
    const en = currentLanguage === 'en';
    host.insertAdjacentHTML('beforeend', `
      <div id="ai-assistant-library-link-modal" class="ai-assistant-search-modal ai-assistant-input-modal" aria-hidden="true" hidden>
        <div class="ai-assistant-search-modal-backdrop" data-library-link-close></div>
        <div class="ai-assistant-input-dialog ai-assistant-library-link-dialog" role="dialog" aria-modal="true" aria-label="${en ? 'Link from library' : 'Lier depuis la bibliothèque'}">
          <div class="ai-assistant-input-modal-head">
            <h3 class="ai-assistant-input-modal-title" id="ai-assistant-library-link-title"></h3>
            <button class="ai-assistant-search-modal-close" type="button" data-library-link-close aria-label="${en ? 'Close' : 'Fermer'}">&times;</button>
          </div>
          <input id="ai-assistant-library-link-search" class="ai-assistant-input-modal-field" type="search" autocomplete="off" placeholder="${en ? 'Search a document…' : 'Rechercher un document…'}">
          <div id="ai-assistant-library-link-list" class="ai-assistant-library-link-list"></div>
        </div>
      </div>`);

    const modal = document.getElementById('ai-assistant-library-link-modal');
    modal.addEventListener('click', (event) => {
      if (event.target.closest('[data-library-link-close]')) { closeLibraryLinkModal(); return; }
      const row = event.target.closest('[data-library-doc-id]');
      if (row) confirmLibraryLinkChoice(row.dataset.libraryDocId);
    });
    document.getElementById('ai-assistant-library-link-search').addEventListener('input', (event) => {
      renderLibraryLinkList(event.target.value);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !modal.hidden) closeLibraryLinkModal();
    });
  }

  let libraryLinkContext = null;

  function renderLibraryLinkList(query) {
    if (!libraryLinkContext) return;
    const list = document.getElementById('ai-assistant-library-link-list');
    if (!list) return;
    const en = currentLanguage === 'en';
    const q = String(query || '').trim().toLowerCase();
    const candidates = libraryLinkContext.candidates.filter((doc) => !q || doc.name.toLowerCase().includes(q));
    list.innerHTML = '';
    if (!candidates.length) {
      const empty = document.createElement('p');
      empty.className = 'ai-assistant-search-empty';
      empty.textContent = en ? 'No matching document.' : 'Aucun document correspondant.';
      list.appendChild(empty);
      return;
    }
    candidates.forEach((doc) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'ai-assistant-library-link-row';
      row.dataset.libraryDocId = doc.id;
      row.innerHTML = `
        <span class="ai-assistant-library-link-row-icon" aria-hidden="true">📄</span>
        <span class="ai-assistant-library-link-row-body">
          <span class="ai-assistant-library-link-row-name"></span>
          <span class="ai-assistant-library-link-row-type"></span>
        </span>`;
      row.querySelector('.ai-assistant-library-link-row-name').textContent = doc.name;
      row.querySelector('.ai-assistant-library-link-row-type').textContent = doc.type || (en ? 'Document' : 'Document');
      list.appendChild(row);
    });
  }

  function confirmLibraryLinkChoice(docId) {
    if (!libraryLinkContext) return;
    const { projectId, candidates } = libraryLinkContext;
    const doc = candidates.find((item) => item.id === docId);
    if (!doc) return;
    attachDocumentToProject(doc, projectId);
    saveKnowledgeLibrary();
    renderProjectWorkspace();
    renderProjectList();
    closeLibraryLinkModal();
    addMessage('bot', currentLanguage === 'en' ? `Source linked to the project: ${doc.name}` : `Source liée au projet : ${doc.name}`);
  }

  function openLibraryLinkModal(projectId, project, candidates) {
    ensureLibraryLinkModal();
    libraryLinkContext = { projectId, candidates };
    const modal = document.getElementById('ai-assistant-library-link-modal');
    const title = document.getElementById('ai-assistant-library-link-title');
    const search = document.getElementById('ai-assistant-library-link-search');
    if (!modal) return;
    const en = currentLanguage === 'en';
    if (title) title.textContent = en ? `Link a document to "${project.name}"` : `Lier un document au projet « ${project.name} »`;
    if (search) search.value = '';
    renderLibraryLinkList('');
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    void modal.offsetWidth;
    modal.classList.add('is-open');
    setTimeout(() => search?.focus(), 60);
  }

  function closeLibraryLinkModal() {
    const modal = document.getElementById('ai-assistant-library-link-modal');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    setTimeout(() => { modal.hidden = true; }, 180);
    libraryLinkContext = null;
  }

  function linkLibraryDocumentToProject(projectId) {
    const project = getProjectById(projectId);
    if (!project) return;
    const candidates = (knowledgeLibrary.documents || []).filter((doc) => !isDocumentLinkedToProject(doc, projectId));
    if (!candidates.length) {
      addMessage('bot', currentLanguage === 'en' ? 'No document available to link from the global Library.' : 'Aucun document disponible à lier depuis la Bibliothèque globale.');
      return;
    }
    openLibraryLinkModal(projectId, project, candidates);
  }

  function removeDocumentFromProject(docId, projectId) {
    const doc = getKnowledgeDocumentById(docId);
    if (!doc || !projectId) return;
    detachDocumentFromProject(doc, projectId);
    saveKnowledgeLibrary();
    renderProjectWorkspace();
    renderProjectList();
  }

  function viewProjectSources(projectId) {
    if (!getProjectById(projectId)) return;
    projectsState.activeProjectId = projectId;
    activeProjectTab = 'sources';
    saveProjectsState();
    setHistoryPanelOpen(true);
    setWorkspaceView('project');
  }

  function handleProjectSourceAction(action, projectId) {
    if (action === 'add' || action === 'import') importDocumentToProject(projectId);
    else if (action === 'link') linkLibraryDocumentToProject(projectId);
    else if (action === 'view') viewProjectSources(projectId);
  }

  function resizeProjectIconDataUrl(dataUrl, maxSide = 320) {
    return new Promise((resolve) => {
      const image = new Image();
      image.onload = () => {
        const naturalWidth = image.naturalWidth || image.width || 1;
        const naturalHeight = image.naturalHeight || image.height || 1;
        const scale = Math.min(1, maxSide / Math.max(naturalWidth, naturalHeight));
        const width = Math.max(1, Math.round(naturalWidth * scale));
        const height = Math.max(1, Math.round(naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) { resolve(''); return; }
        ctx.fillStyle = '#12121f';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(image, 0, 0, width, height);
        try {
          resolve(canvas.toDataURL('image/jpeg', 0.86));
        } catch (error) {
          resolve('');
        }
      };
      image.onerror = () => resolve('');
      image.src = dataUrl;
    });
  }

  // Toute image est acceptee : les photos sont automatiquement redimensionnees/compressees
  // cote client (canvas) avant stockage, donc ni le format d'origine ni son poids ne bloquent l'import.
  async function importProjectIconImage(project) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.className = 'ai-assistant-file-input';
    input.setAttribute('aria-hidden', 'true');
    const file = await new Promise((resolve) => {
      input.addEventListener('change', () => resolve(input.files?.[0] || null), { once: true });
      (panel || document.body).appendChild(input);
      input.click();
      window.setTimeout(() => resolve(null), 60000);
    });
    input.remove();
    if (!file) return;
    if (!/^image\//i.test(file.type || '') && !/\.(png|jpe?g|webp|gif|bmp|heic|heif|avif|svg)$/i.test(file.name || '')) {
      addMessage('bot', 'Ce fichier ne semble pas être une image.');
      return;
    }
    const rawDataUrl = await readFileAsDataUrl(file);
    const isVector = /svg/i.test(file.type || '') || /\.svg$/i.test(file.name || '');
    const dataUrl = isVector ? rawDataUrl : await resizeProjectIconDataUrl(rawDataUrl);
    if (!dataUrl) {
      addMessage('bot', 'Impossible de traiter cette image. Essayez un autre fichier.');
      return;
    }
    project.iconImage = dataUrl;
    project.icon = project.icon || project.name.charAt(0).toUpperCase();
    project.updatedAt = Date.now();
    saveProjectsState();
    renderProjectList();
    if (project.id === projectsState.activeProjectId) renderProjectWorkspace();
  }

  async function changeProjectAppearance(projectId) {
    const project = getProjectById(projectId);
    if (!project) return;
    const choice = await window.DBSDialog?.projectIcon({
      icon: project.icon || project.name.charAt(0).toUpperCase(),
      image: project.iconImage,
      cleanIcon: cleanProjectIcon
    });
    if (!choice) return;
    if (choice.importImage) {
      await importProjectIconImage(project);
      return;
    }
    project.icon = choice.icon || project.icon;
    project.iconImage = cleanProjectIconImage(choice.image);
    project.updatedAt = Date.now();
    saveProjectsState();
    renderProjectList();
    if (project.id === projectsState.activeProjectId) renderProjectWorkspace();
  }

  async function requestProjectDeletion(projectId) {
    const project = getProjectById(projectId);
    if (!project) return;
    const stats = getProjectStats(projectId);
    const memories = countProjectMemories(project);
    const en = currentLanguage === 'en';
    const count = (value, one, many) => `${value} ${value > 1 ? many : one}`;
    const confirmed = await showConfirmDialog({
      title: en ? `Permanently delete “${project.name}”?` : `Supprimer définitivement « ${project.name} » ?`,
      message: (en
        ? [count(stats.conversations, 'conversation', 'conversations'), count(stats.documents, 'source', 'sources'), count(memories, 'associated memory', 'associated memories')]
        : [count(stats.conversations, 'conversation', 'conversations'), count(stats.documents, 'source', 'sources'), count(memories, 'mémoire associée', 'mémoires associées')]
      ).join(' · '),
      note: en
        ? 'Its memory and tasks will be lost. Its conversations and documents are kept, outside the project.'
        : 'Sa mémoire et ses tâches seront perdues. Ses conversations et ses documents sont conservés, hors du projet.',
      confirmLabel: en ? 'Delete' : 'Supprimer'
    });
    if (confirmed) deleteProjectConfirmed(projectId);
  }

  function deleteProjectConfirmed(projectId) {
    const project = getProjectById(projectId);
    if (!project) return;
    (sessionsState.sessions || []).forEach((session) => {
      if (getSessionProjectId(session) === projectId) {
        session.projectId = null;
        session.updatedAt = Date.now();
      }
    });
    (knowledgeLibrary.documents || []).forEach((doc) => {
      if (isDocumentLinkedToProject(doc, projectId)) detachDocumentFromProject(doc, projectId);
    });
    trackDeletedProjectId(projectId);
    projectsState.projects = (projectsState.projects || []).filter((item) => item.id !== projectId);
    projectsState.projects.forEach((item) => {
      item.ragProjectIds = (item.ragProjectIds || []).filter((id) => id !== projectId);
    });
    if (projectsState.activeProjectId === projectId) projectsState.activeProjectId = projectsState.projects[0]?.id || '';
    saveSessionsState();
    saveKnowledgeLibrary();
    saveProjectsState();
    setWorkspaceView(projectsState.activeProjectId ? 'project' : 'chat');
    renderSessionOptions();
    renderProjectList();
  }

  function handleProjectMenuAction(action, projectId) {
    if (!projectId) return;
    if (action === 'open') openProject(projectId);
    else if (action === 'rename') renameProject(projectId);
    else if (action === 'duplicate') duplicateProject(projectId);
    else if (action === 'sources-menu') return;
    else if (action === 'export-menu') return;
    else if (action === 'share') shareProject(projectId);
    else if (action === 'appearance') changeProjectAppearance(projectId);
    else if (action === 'delete') requestProjectDeletion(projectId);
  }

  function fileSizeFromChars(chars) {
    const en = currentLanguage === 'en';
    const units = en ? ['B', 'KB', 'MB'] : ['o', 'Ko', 'Mo'];
    const bytes = Math.max(0, Number(chars) || 0);
    if (!bytes) return `0 ${units[0]}`;
    if (bytes < 1024) return `${bytes} ${units[0]}`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 102.4) / 10} ${units[1]}`;
    return `${Math.round(bytes / (1024 * 102.4)) / 10} ${units[2]}`;
  }

  function setWorkspaceView(view) {
    const isLibrary = view === 'library';
    const isProject = view === 'project';
    const isSettings = view === 'settings';
    isLibraryViewOpen = isLibrary;
    if (panel) {
      panel.classList.toggle('is-library-view', isLibrary);
      panel.classList.toggle('is-project-view', isProject);
      panel.classList.toggle('is-settings-view', isSettings);
    }
    if (libraryView) {
      libraryView.hidden = !isLibrary;
      libraryView.setAttribute('aria-hidden', String(!isLibrary));
    }
    if (projectView) {
      projectView.hidden = !isProject;
      projectView.setAttribute('aria-hidden', String(!isProject));
    }
    if (settingsView) {
      settingsView.hidden = !isSettings;
      settingsView.setAttribute('aria-hidden', String(!isSettings));
    }
    if (sessionLibraryButton) sessionLibraryButton.classList.toggle('is-active', isLibrary);
    if (settingsOpenButton) settingsOpenButton.classList.toggle('is-active', isSettings);
    if (isLibrary) renderKnowledgeLibraryView();
    if (isProject) renderProjectWorkspace();
    if (isSettings) renderSettingsView();
    if (!isLibrary) closeLibraryCardMenu();
    if (!isLibrary) closeMediaPreview();
    updateScrollBottomButton();
  }

  function getSessionById(sessionId) {
    return sessionsState.sessions.find((session) => session.id === sessionId) || null;
  }

  function closeSessionContextMenu() {
    if (!sessionContextMenu) return;
    sessionContextMenu.classList.remove('is-open');
    sessionContextMenu.setAttribute('aria-hidden', 'true');
    activeContextSessionId = '';
  }

  function closeProjectContextMenu() {
    if (!projectContextMenu) return;
    projectContextMenu.classList.remove('is-open');
    projectContextMenu.setAttribute('aria-hidden', 'true');
    activeContextProjectId = '';
  }

  function openSessionContextMenu(event, sessionId) {
    if (!sessionContextMenu || !historyPanel || !getSessionById(sessionId)) return;
    event.preventDefault();
    closeProjectContextMenu();
    activeContextSessionId = sessionId;
    sessionContextMenu.classList.add('is-open');
    sessionContextMenu.setAttribute('aria-hidden', 'false');
    const panelRect = historyPanel.getBoundingClientRect();
    const ownerRect = panel?.getBoundingClientRect() || panelRect;
    const menuRect = sessionContextMenu.getBoundingClientRect();
    const maxLeft = Math.max(10, ownerRect.right - panelRect.left - menuRect.width - 12);
    const left = Math.min(
      Math.max(event.clientX - panelRect.left, 10),
      maxLeft
    );
    const top = Math.min(
      Math.max(event.clientY - panelRect.top, 10),
      Math.max(10, panelRect.height - menuRect.height - 10)
    );
    sessionContextMenu.style.left = `${left}px`;
    sessionContextMenu.style.top = `${top}px`;
  }

  function openProjectContextMenu(event, projectId) {
    if (!projectContextMenu || !historyPanel || !getProjectById(projectId)) return;
    event.preventDefault();
    closeSessionContextMenu();
    activeContextProjectId = projectId;
    projectContextMenu.classList.add('is-open');
    projectContextMenu.setAttribute('aria-hidden', 'false');
    const panelRect = historyPanel.getBoundingClientRect();
    const ownerRect = panel?.getBoundingClientRect() || panelRect;
    const menuRect = projectContextMenu.getBoundingClientRect();
    const maxLeft = Math.max(10, ownerRect.right - panelRect.left - menuRect.width - 12);
    const left = Math.min(Math.max(event.clientX - panelRect.left, 10), maxLeft);
    const top = Math.min(
      Math.max(event.clientY - panelRect.top, 10),
      Math.max(10, panelRect.height - menuRect.height - 10)
    );
    projectContextMenu.style.left = `${left}px`;
    projectContextMenu.style.top = `${top}px`;
    projectContextMenu.classList.toggle('is-export-left', event.clientX > window.innerWidth - 460);
  }

  function setAssistantRequestRunning(active) {
    if (panel) panel.classList.toggle('is-requesting', active);
    if (stopButton) {
      stopButton.hidden = !active;
      stopButton.disabled = !active;
      stopButton.classList.toggle('is-visible', active);
    }
    if (assistantSendButton) {
      assistantSendButton.disabled = active;
      assistantSendButton.setAttribute('aria-disabled', String(active));
    }
  }

  function setAssistantExpanded(expanded) {
    if (!panel) return;
    panel.classList.toggle('is-expanded', expanded);
    if (expandButton) {
      const label = expanded ? i18n.restoreTitle : i18n.maximizeTitle;
      expandButton.classList.toggle('is-active', expanded);
      expandButton.setAttribute('aria-pressed', String(expanded));
      expandButton.setAttribute('aria-label', label);
      expandButton.title = label;
    }
  }

  function isConversationNearBottom() {
    if (!messagesContainer) return true;
    return messagesContainer.scrollHeight - messagesContainer.scrollTop - messagesContainer.clientHeight < 72;
  }

  function updateScrollBottomButton() {
    if (!scrollBottomButton || !messagesContainer) return;
    const shouldShow = panel?.classList.contains('is-open') && !isConversationNearBottom();
    scrollBottomButton.classList.toggle('is-visible', Boolean(shouldShow));
    scrollBottomButton.setAttribute('aria-hidden', String(!shouldShow));
    scrollBottomButton.tabIndex = shouldShow ? 0 : -1;
  }

  function scrollConversationToBottom(behavior = 'smooth') {
    if (!messagesContainer) return;
    messagesContainer.scrollTo({ top: messagesContainer.scrollHeight, behavior });
    window.setTimeout(updateScrollBottomButton, behavior === 'smooth' ? 260 : 0);
  }

  function isDesktopPanelDragEnabled() {
    return window.matchMedia('(min-width: 769px)').matches;
  }

  function clampPanelPosition(left, top) {
    if (!panel) return { left, top };
    const margin = 8;
    const docEl = document.documentElement;
    const maxLeft = Math.max(margin, docEl.clientWidth - panel.offsetWidth - margin);
    const maxTop = Math.max(margin, docEl.scrollHeight - panel.offsetHeight - margin);
    return {
      left: Math.min(Math.max(left, margin), maxLeft),
      top: Math.min(Math.max(top, margin), maxTop),
    };
  }

  function clampPanelSize(width, height) {
    const minWidth = 560;
    const minHeight = 420;
    const viewportMargin = 8;
    const maxWidth = Math.max(minWidth, window.innerWidth - (viewportMargin * 2));
    const maxHeight = Math.max(minHeight, window.innerHeight - (viewportMargin * 2));
    return {
      width: Math.min(Math.max(width, minWidth), maxWidth),
      height: Math.min(Math.max(height, minHeight), maxHeight),
    };
  }

  function applyPanelSize(width, height, persist = true) {
    if (!panel) return;
    const next = clampPanelSize(width, height);
    panel.style.width = `${next.width}px`;
    panel.style.height = `${next.height}px`;
    panel.style.maxWidth = 'none';
    panel.style.maxHeight = 'none';
    if (!persist) return;
    try {
      localStorage.setItem(panelSizeStorageKey, JSON.stringify(next));
    } catch (_) {}
  }

  function loadPanelSize() {
    if (!panel || !isDesktopPanelDragEnabled()) return;
    try {
      const raw = localStorage.getItem(panelSizeStorageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const width = Number(parsed?.width);
      const height = Number(parsed?.height);
      if (!Number.isFinite(width) || !Number.isFinite(height)) return;
      applyPanelSize(width, height, false);
    } catch (_) {}
  }

  function applyPanelPosition(left, top, persist = true) {
    if (!panel) return;
    const next = clampPanelPosition(left, top);
    panel.style.position = 'absolute';
    panel.style.left = `${next.left}px`;
    panel.style.top = `${next.top}px`;
    panel.style.transform = panel.classList.contains('is-open')
      ? 'translate(0, 0) scale(1)'
      : 'translate(0, 0) scale(0.98)';
    panel.classList.add('is-draggable');
    if (!persist) return;
    try {
      localStorage.setItem(panelPositionStorageKey, JSON.stringify(next));
    } catch (_) {}
  }

  function loadPanelPosition() {
    if (!panel || !isDesktopPanelDragEnabled()) return;
    try {
      const raw = localStorage.getItem(panelPositionStorageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const left = Number(parsed?.left);
      const top = Number(parsed?.top);
      if (!Number.isFinite(left) || !Number.isFinite(top)) return;
      applyPanelPosition(left, top, false);
    } catch (_) {}
  }

  function resetPanelPosition(removeSaved = false) {
    if (!panel) return;
    panel.classList.remove('is-draggable');
    panel.style.removeProperty('position');
    panel.style.removeProperty('left');
    panel.style.removeProperty('top');
    panel.style.removeProperty('transform');
    if (!removeSaved) return;
    try { localStorage.removeItem(panelPositionStorageKey); } catch (_) {}
  }

  function resetPanelSize(removeSaved = false) {
    if (!panel) return;
    panel.style.removeProperty('width');
    panel.style.removeProperty('height');
    panel.style.removeProperty('max-width');
    panel.style.removeProperty('max-height');
    if (!removeSaved) return;
    try { localStorage.removeItem(panelSizeStorageKey); } catch (_) {}
  }

  function placePanelInCurrentViewport() {
    if (!panel || !isDesktopPanelDragEnabled()) return;
    const panelWidth = panel.offsetWidth || Math.min(window.innerWidth - 24, 940);
    const panelHeight = panel.offsetHeight || Math.min(window.innerHeight - 128, 760);
    const left = window.scrollX + Math.max(8, Math.round((window.innerWidth - panelWidth) / 2));
    const top = window.scrollY + Math.max(8, Math.round((window.innerHeight - panelHeight) / 2));
    applyPanelPosition(left, top, false);
  }

  function setupPanelDrag() {
    if (!panel) return;
    let dragState = null;
    let resizeState = null;

    function autoScrollDuringDrag(event) {
      const edge = 36;
      const speed = 14;
      if (event.clientY >= window.innerHeight - edge) window.scrollBy(0, speed);
      else if (event.clientY <= edge) window.scrollBy(0, -speed);
    }

    function isInteractiveDragTarget(target) {
      if (!target || !target.closest) return false;
      return Boolean(target.closest(
        'input, textarea, button, select, option, a, label, [contenteditable="true"], .ai-assistant-attach-menu'
      ));
    }

    panelHeader?.addEventListener('mousedown', (event) => {
      if (!isDesktopPanelDragEnabled()) return;
      if (!panel.classList.contains('is-open')) return;
      if (panel.classList.contains('is-expanded')) return;
      if (event.button !== 0) return;
      if (isInteractiveDragTarget(event.target)) return;
      const rect = panel.getBoundingClientRect();
      const panelPageLeft = rect.left + window.scrollX;
      const panelPageTop = rect.top + window.scrollY;
      const offsetX = event.pageX - panelPageLeft;
      const offsetY = event.pageY - panelPageTop;
      const resizeHandleSize = 26;
      const isOnResizeHandle = offsetX >= rect.width - resizeHandleSize && offsetY >= rect.height - resizeHandleSize;
      if (isOnResizeHandle) return;
      dragState = { offsetX, offsetY };
      panel.classList.add('is-dragging');
      event.preventDefault();
    });

    window.addEventListener('mousemove', (event) => {
      if (!dragState || !panel) return;
      autoScrollDuringDrag(event);
      const left = event.pageX - dragState.offsetX;
      const top = event.pageY - dragState.offsetY;
      applyPanelPosition(left, top, false);
    });

    panel.querySelectorAll('[data-resize-corner]').forEach((handle) => {
      handle.addEventListener('mousedown', (event) => {
        if (!isDesktopPanelDragEnabled()) return;
        if (!panel.classList.contains('is-open')) return;
        if (panel.classList.contains('is-expanded')) return;
        if (event.button !== 0) return;
        const rect = panel.getBoundingClientRect();
        resizeState = {
          corner: handle.getAttribute('data-resize-corner') || 'se',
          startX: event.pageX, startY: event.pageY,
          startLeft: rect.left + window.scrollX,
          startTop: rect.top + window.scrollY,
          startWidth: rect.width, startHeight: rect.height,
        };
        panel.classList.add('is-resizing');
        event.preventDefault();
        event.stopPropagation();
      });
    });

    window.addEventListener('mousemove', (event) => {
      if (!resizeState || !panel) return;
      const dx = event.pageX - resizeState.startX;
      const dy = event.pageY - resizeState.startY;
      const minWidth = 560, minHeight = 420, margin = 8;
      const maxWidth = Math.max(minWidth, window.innerWidth - margin * 2);
      const maxHeight = Math.max(minHeight, window.innerHeight - margin * 2);
      const resizeFromLeft = resizeState.corner.includes('w');
      const resizeFromTop = resizeState.corner.includes('n');
      let width = resizeFromLeft ? resizeState.startWidth - dx : resizeState.startWidth + dx;
      let height = resizeFromTop ? resizeState.startHeight - dy : resizeState.startHeight + dy;
      width = Math.min(Math.max(width, minWidth), maxWidth);
      height = Math.min(Math.max(height, minHeight), maxHeight);
      const left = resizeFromLeft ? resizeState.startLeft + resizeState.startWidth - width : resizeState.startLeft;
      const top = resizeFromTop ? resizeState.startTop + resizeState.startHeight - height : resizeState.startTop;
      applyPanelSize(width, height, false);
      applyPanelPosition(left, top, false);
    });

    window.addEventListener('mouseup', () => {
      if (resizeState && panel) {
        resizeState = null;
        panel.classList.remove('is-resizing');
        const rect = panel.getBoundingClientRect();
        if (Number.isFinite(rect.width) && Number.isFinite(rect.height)) applyPanelSize(rect.width, rect.height, true);
        const left = Number.parseFloat(panel.style.left);
        const top = Number.parseFloat(panel.style.top);
        if (Number.isFinite(left) && Number.isFinite(top)) applyPanelPosition(left, top, true);
        return;
      }
      // IMPORTANT : ne jamais re-figer panel.style.width/height ici pour un
      // simple clic (mouseup se declenche sur TOUT clic dans la fenetre, pas
      // seulement apres un redimensionnement). Le faire recalculait la taille
      // via getBoundingClientRect() a chaque clic et la reappliquait en inline
      // style, ce qui faisait retrecir le panneau petit a petit a chaque clic.
      if (!dragState || !panel) return;
      dragState = null;
      panel.classList.remove('is-dragging');
      const left = Number.parseFloat(panel.style.left);
      const top = Number.parseFloat(panel.style.top);
      if (Number.isFinite(left) && Number.isFinite(top)) applyPanelPosition(left, top, true);
    });

    window.addEventListener('resize', () => {
      if (!panel) return;
      if (panel.classList.contains('is-expanded')) return;
      if (!isDesktopPanelDragEnabled()) { resetPanelPosition(false); resetPanelSize(false); return; }
      const width = Number.parseFloat(panel.style.width);
      const height = Number.parseFloat(panel.style.height);
      if (Number.isFinite(width) && Number.isFinite(height)) applyPanelSize(width, height, false);
      else loadPanelSize();
      const left = Number.parseFloat(panel.style.left);
      const top = Number.parseFloat(panel.style.top);
      if (Number.isFinite(left) && Number.isFinite(top)) applyPanelPosition(left, top, false);
      else loadPanelPosition();
    });
  }

  function normalizeRagSourcesUsed(rawSources) {
    if (!Array.isArray(rawSources) || !rawSources.length) return [];
    return rawSources
      .filter((source) => source && typeof source === 'object')
      .map((source) => ({
        id: Number(source.id) || 0,
        documentId: String(source.documentId || ''),
        documentName: String(source.documentName || ''),
        documentType: String(source.documentType || ''),
        locators: Array.isArray(source.locators) ? source.locators.map((locator) => String(locator)) : [],
        sourceScope: source.sourceScope === 'global' ? 'global' : 'project',
        excerpt: String(source.excerpt || '').slice(0, 220)
      }))
      .filter((source) => source.id > 0)
      .slice(0, 12);
  }

  function normalizeWebSourcesUsed(rawSources) {
    if (!Array.isArray(rawSources) || !rawSources.length) return [];
    return rawSources
      .filter((source) => source && typeof source === 'object')
      .map((source) => ({
        index: Number(source.index) || 0,
        title: String(source.title || ''),
        link: String(source.link || ''),
        snippet: String(source.snippet || '').slice(0, 220),
        publishedDate: String(source.publishedDate || '')
      }))
      .filter((source) => /^https?:\/\//i.test(source.link))
      .slice(0, 12);
  }

  // Metadonnees UI uniquement (panneau Sources / bloc "Sources utilisees").
  // Cette fonction prepare l'historique pour la persistance locale, jamais
  // pour le payload OpenRouter (voir askAI : payload.history ne garde que
  // {role, content}).
  // Question laissée en suspens par l'agent : elle doit survivre au rechargement de la page.
  function normalizeAgentQuestion(value) {
    if (!value?.objective || !value?.question) return null;
    return {
      objective: String(value.objective).slice(0, 2000),
      question: String(value.question).slice(0, 300),
      options: (Array.isArray(value.options) ? value.options : []).slice(0, 4).map((option) => String(option).slice(0, 80))
    };
  }

  // Trace d'une mission de l'agent : elle suit la conversation (synchronisation, sauvegarde, suppression).
  function normalizeAgentRun(value) {
    if (!value?.objective || !Array.isArray(value.steps)) return null;
    return {
      objective: String(value.objective).slice(0, 2000),
      answer: String(value.answer || '').slice(0, 1000),
      status: String(value.status || '').slice(0, 20),
      model: String(value.model || '').slice(0, 80),
      at: Number(value.at) || Date.now(),
      seconds: Number(value.seconds) || 0,
      costUsd: Number(value.costUsd) || 0,
      steps: value.steps.slice(0, 12).map((step) => ({
        tool: String(step?.tool || '').slice(0, 40),
        query: String(step?.query || '').slice(0, 200),
        ok: step?.ok !== false,
        detail: String(step?.detail || '').slice(0, 60),
        // L'adresse est gardée ; la capture, trop lourde, ne l'est pas.
        ...(String(step?.page?.url || '').startsWith('https://')
          ? { page: { url: String(step.page.url).slice(0, 500), title: String(step.page.title || '').slice(0, 200) } } : {}),
        found: (Array.isArray(step?.found) ? step.found : []).slice(0, 10).map((label) => String(label).slice(0, 160))
      })),
      ...(Array.isArray(value.mails) && value.mails.length ? { mails: value.mails.slice(0, 60).map((mail) => ({
        ...Object.fromEntries(['ref', 'id', 'threadId', 'account', 'name', 'email', 'subject', 'snippet'].map((key) => [key, String(mail?.[key] || '').slice(0, 220)])),
        at: Number(mail?.at) || 0, unread: mail?.unread === true, important: mail?.important === true
      })) } : {}),
      ...(value.produced ? { produced: {
        tasks: normalizeTasks(value.produced.tasks).slice(0, 20),
        files: (Array.isArray(value.produced.files) ? value.produced.files : []).slice(0, 3)
          .filter((file) => file?.name && file?.content)
          .map((file) => ({ name: String(file.name).slice(0, 100), content: String(file.content).slice(0, 20000) }))
      } } : {})
    };
  }

  function normalizeHistory(history) {
    if (!Array.isArray(history)) return [];
    return history
      .map((entry) => {
        const role = entry?.role === 'assistant' ? 'assistant' : 'user';
        const content = typeof entry?.content === 'string' ? entry.content : String(entry?.content ?? '');
        const normalized = { role, content: content.trim().slice(0, maxStoredMessageLength) };
        if (role === 'assistant') {
          const ragSourcesUsed = normalizeRagSourcesUsed(entry?.ragSourcesUsed);
          if (ragSourcesUsed.length) normalized.ragSourcesUsed = ragSourcesUsed;
          const webSourcesUsed = normalizeWebSourcesUsed(entry?.webSourcesUsed);
          if (webSourcesUsed.length) normalized.webSourcesUsed = webSourcesUsed;
          const agentQuestion = normalizeAgentQuestion(entry?.agentQuestion);
          if (agentQuestion) normalized.agentQuestion = agentQuestion;
          const agentRun = normalizeAgentRun(entry?.agentRun);
          if (agentRun) normalized.agentRun = agentRun;
          if (entry?.model) normalized.model = String(entry.model).slice(0, 80);
          if (Number(entry?.at)) normalized.at = Number(entry.at);
        }
        return normalized;
      })
      .filter((m) => m.content.length > 0)
      .slice(-maxStoredMessagesPerSession);
  }

  function compactTextForMemory(text, limit = 260) {
    const compact = String(text || '').replace(/\s+/g, ' ').trim();
    if (compact.length <= limit) return compact;
    return `${compact.slice(0, limit - 3).trim()}...`;
  }

  function truncateText(text, limit = 220) {
    const compact = String(text || '').replace(/\s+/g, ' ').trim();
    const max = Math.max(12, Number(limit) || 220);
    if (compact.length <= max) return compact;
    return `${compact.slice(0, max - 3).trim()}...`;
  }

  const readableFileExtensions = new Set(['txt','md','markdown','json','csv','log','xml','html','htm','js','ts','css','py','php','java','c','cpp','sql','yaml','yml']);
  const imageFileExtensions = new Set(['png','jpg','jpeg','webp','bmp','gif','tiff']);
  const pdfFileExtensions = new Set(['pdf']);
  const docxFileExtensions = new Set(['docx']);
  const excelFileExtensions = new Set(['xlsx','xls']);
  const powerPointFileExtensions = new Set(['pptx','ppt']);
  let tesseractLoaderPromise = null;
  let pdfJsLoaderPromise = null;
  let mammothLoaderPromise = null;
  let sheetJsLoaderPromise = null;
  let jsZipLoaderPromise = null;
  let html2PdfLoaderPromise = null;
  let jsPdfLoaderPromise = null;
  const maxLocalFilesPerPrompt = 15;
  const maxTextCharsPerFile = 12000;
  const maxDocumentCharsPerFile = 60000;
  const maxExcelContextCharsPerFile = 120000;
  const maxImageOcrCharsPerFile = 8000;

  function getFileExtension(name) {
    const safeName = String(name || '');
    const idx = safeName.lastIndexOf('.');
    return idx >= 0 ? safeName.slice(idx + 1).toLowerCase() : '';
  }

  function getTelemetryFileKind(file) {
    const extension = getFileExtension(file?.name);
    if (isPdfFile(file)) return 'pdf';
    if (isDocxFile(file)) return 'docx';
    if (isExcelFile(file)) return extension === 'csv' ? 'csv' : 'xlsx';
    if (isPowerPointFile(file)) return 'pptx';
    if (extension === 'csv') return 'csv';
    return '';
  }

  function buildAttachmentTelemetry(file, extractedTextLength = 0) {
    const kind = getTelemetryFileKind(file);
    if (!kind) return null;
    const extension = getFileExtension(file?.name) || kind;
    return {
      id: getFileAttachmentId(file, 'file'),
      name: file?.name || (extension ? `document.${extension}` : 'document'),
      type: String(file?.type || '').slice(0, 120),
      size: Number(file?.size || 0) || 0,
      extractedTextLength: Number(extractedTextLength || 0) || 0,
      kind
    };
  }

  function getFileAttachmentId(file, prefix = 'file') {
    const name = String(file?.name || 'document');
    const type = String(file?.type || getFileExtension(name) || 'application/octet-stream');
    const size = Number(file?.size || 0) || 0;
    const modified = Number(file?.lastModified || 0) || 0;
    return `${prefix}:${name}:${type}:${size}:${modified}`;
  }

  function getPendingAttachmentKey(item) {
    if (item?.id) return String(item.id);
    const name = String(item?.name || '').trim().toLowerCase();
    const type = String(item?.type || item?.mimeType || item?.kind || '').trim().toLowerCase();
    const size = Number(item?.size || 0) || 0;
    return `${name}|${type}|${size}`;
  }

  function mergePendingItems(existing, incoming, limit = maxLocalFilesPerPrompt) {
    const merged = [];
    const seen = new Set();
    [...(existing || []), ...(incoming || [])].forEach((item) => {
      if (!item || merged.length >= limit) return;
      const key = getPendingAttachmentKey(item);
      if (seen.has(key)) return;
      seen.add(key);
      merged.push(item);
    });
    return merged;
  }

  function isReadableTextFile(file) {
    if (!file) return false;
    if (isDocxFile(file) || isPdfFile(file) || isImageFile(file) || isExcelFile(file) || isPowerPointFile(file)) return false;
    const mime = String(file.type || '').toLowerCase();
    if (mime.startsWith('text/')) return true;
    if (mime.includes('json') || mime.includes('xml') || mime.includes('csv') || mime.includes('javascript')) return true;
    return readableFileExtensions.has(getFileExtension(file.name));
  }

  function isImageFile(file) {
    if (!file) return false;
    const mime = String(file.type || '').toLowerCase();
    if (mime.startsWith('image/')) return true;
    return imageFileExtensions.has(getFileExtension(file.name));
  }

  function isPdfFile(file) {
    if (!file) return false;
    const mime = String(file.type || '').toLowerCase();
    if (mime === 'application/pdf') return true;
    return pdfFileExtensions.has(getFileExtension(file.name));
  }

  function isDocxFile(file) {
    if (!file) return false;
    const mime = String(file.type || '').toLowerCase();
    if (mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') return true;
    return docxFileExtensions.has(getFileExtension(file.name));
  }

  function isExcelFile(file) {
    if (!file) return false;
    const mime = String(file.type || '').toLowerCase();
    if (mime === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') return true;
    if (mime === 'application/vnd.ms-excel') return true;
    if (mime === 'application/x-excel') return true;
    return excelFileExtensions.has(getFileExtension(file.name));
  }

  function isPowerPointFile(file) {
    if (!file) return false;
    const mime = String(file.type || '').toLowerCase();
    if (mime === 'application/vnd.openxmlformats-officedocument.presentationml.presentation') return true;
    if (mime === 'application/vnd.ms-powerpoint') return true;
    if (mime.includes('presentationml') || mime.includes('powerpoint')) return true;
    return powerPointFileExtensions.has(getFileExtension(file.name));
  }

  function readFileAsText(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('file_read_error'));
      reader.readAsText(file);
    });
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('file_dataurl_error'));
      reader.readAsDataURL(file);
    });
  }

  function fileSizeLabel(bytes) {
    const en = currentLanguage === 'en';
    const units = en ? ['B', 'KB', 'MB'] : ['o', 'Ko', 'Mo'];
    const size = Number(bytes) || 0;
    if (!size) return '';
    if (size < 1024) return `${size} ${units[0]}`;
    if (size < 1024 * 1024) return `${Math.round(size / 102.4) / 10} ${units[1]}`;
    return `${Math.round(size / (1024 * 102.4)) / 10} ${units[2]}`;
  }

  function createImageThumbnailDataUrl(dataUrl, maxSide = libraryImagePreviewSize) {
    return new Promise((resolve) => {
      if (!String(dataUrl || '').startsWith('data:image/')) { resolve(''); return; }
      const image = new Image();
      image.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(image.naturalWidth || image.width, image.naturalHeight || image.height));
        const width = Math.max(1, Math.round((image.naturalWidth || image.width) * scale));
        const height = Math.max(1, Math.round((image.naturalHeight || image.height) * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) { resolve(''); return; }
        ctx.drawImage(image, 0, 0, width, height);
        try {
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } catch (error) {
          resolve('');
        }
      };
      image.onerror = () => resolve('');
      image.src = dataUrl;
    });
  }

  function dataUrlToBlob(dataUrl) {
    const match = String(dataUrl || '').match(/^data:([^;,]+)?(;base64)?,(.*)$/);
    if (!match) return null;
    const mimeType = match[1] || 'application/octet-stream';
    const isBase64 = Boolean(match[2]);
    const payload = match[3] || '';
    try {
      const binary = isBase64 ? atob(payload) : decodeURIComponent(payload);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
      return new Blob([bytes], { type: mimeType });
    } catch (error) {
      return null;
    }
  }

  function openKnowledgeLibraryDb() {
    if (!window.indexedDB) return Promise.resolve(null);
    if (knowledgeLibraryDbPromise) return knowledgeLibraryDbPromise;
    knowledgeLibraryDbPromise = new Promise((resolve) => {
      const request = indexedDB.open(knowledgeLibraryDbName, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(knowledgeLibraryFileStoreName)) {
          db.createObjectStore(knowledgeLibraryFileStoreName, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        assistantLog('warn', 'library_indexeddb_open_failed', { reason: request.error?.message || 'indexeddb_open_failed' });
        resolve(null);
      };
    });
    return knowledgeLibraryDbPromise;
  }

  async function putKnowledgeOriginalFile(docId, file) {
    if (!docId || !file) return false;
    const storedFile = {
      id: docId,
      name: file.name || 'document',
      mimeType: file.type || 'application/octet-stream',
      size: file.size || 0,
      savedAt: new Date().toISOString(),
      blob: file.slice(0, file.size, file.type || 'application/octet-stream')
    };
    knowledgeOriginalFileMemoryStore.set(docId, storedFile);
    const db = await openKnowledgeLibraryDb();
    if (!db) return true;
    return new Promise((resolve) => {
      const tx = db.transaction(knowledgeLibraryFileStoreName, 'readwrite');
      tx.objectStore(knowledgeLibraryFileStoreName).put(storedFile);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => {
        assistantLog('warn', 'library_original_file_save_failed', {
          fileName: file?.name || 'document',
          reason: tx.error?.message || 'indexeddb_put_failed'
        });
        resolve(false);
      };
    });
  }

  async function getKnowledgeOriginalFile(doc) {
    if (doc?.id && knowledgeOriginalFileMemoryStore.has(doc.id)) {
      return knowledgeOriginalFileMemoryStore.get(doc.id);
    }
    const db = await openKnowledgeLibraryDb();
    if (!db || !doc?.id) return null;
    return new Promise((resolve) => {
      const tx = db.transaction(knowledgeLibraryFileStoreName, 'readonly');
      const request = tx.objectStore(knowledgeLibraryFileStoreName).get(doc.id);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => resolve(null);
    });
  }

  async function clearKnowledgeOriginalFiles() {
    knowledgeOriginalFileMemoryStore.clear();
    const db = await openKnowledgeLibraryDb();
    if (!db) return;
    await new Promise((resolve) => {
      const tx = db.transaction(knowledgeLibraryFileStoreName, 'readwrite');
      tx.objectStore(knowledgeLibraryFileStoreName).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  async function deleteKnowledgeOriginalFile(docId) {
    if (!docId) return;
    knowledgeOriginalFileMemoryStore.delete(docId);
    const db = await openKnowledgeLibraryDb();
    if (!db) return;
    await new Promise((resolve) => {
      const tx = db.transaction(knowledgeLibraryFileStoreName, 'readwrite');
      tx.objectStore(knowledgeLibraryFileStoreName).delete(docId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  const documentSheetColors = {
    pdf: '#ff6b6b', excel: '#22b573', powerpoint: '#f0793a', docx: '#4b8dff',
    html: '#ff9b45', text: '#38b6d8', project_memory: '#a06bff', document: '#a06bff'
  };

  // Document sans image : une feuille avec son format, sans répéter le titre.
  function createDocumentSheet(type, kind) {
    const label = String(type || 'DOC').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7) || 'DOC';
    const color = documentSheetColors[kind] || documentSheetColors.document;
    const template = document.createElement('template');
    template.innerHTML = `<svg class="ai-assistant-doc-sheet" viewBox="0 0 64 80" aria-hidden="true">
      <path class="ai-assistant-doc-sheet-page" d="M10 2h30l20 20v50a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6V8a6 6 0 0 1 6-6z"/>
      <path class="ai-assistant-doc-sheet-fold" d="M40 2v14a6 6 0 0 0 6 6h14"/>
      <path class="ai-assistant-doc-sheet-lines" d="M14 32h36M14 40h26"/>
      <rect x="4" y="51" width="56" height="18" fill="${color}"/>
      <text x="32" y="64.5" text-anchor="middle" font-size="${label.length > 5 ? 10.5 : 13}">${label}</text>
    </svg>`;
    return template.content.firstElementChild;
  }

  // Pages, Keynote et Numbers embarquent souvent une image de la première page.
  async function createIworkPreviewDataUrl(file) {
    try {
      const JSZip = await loadJsZipLibrary();
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      const entry = ['preview.jpg', 'preview-web.jpg', 'QuickLook/Thumbnail.jpg'].map((name) => zip.file(name)).find(Boolean);
      if (!entry) return '';
      return await createImageThumbnailDataUrl(`data:image/jpeg;base64,${await entry.async('base64')}`);
    } catch (error) {
      assistantLog('warn', 'library_iwork_preview_failed', { reason: error?.message || 'iwork_preview_failed' });
      return '';
    }
  }

  function isIworkType(type) {
    return ['PAGES', 'KEY', 'NUMBERS'].includes(String(type || '').toUpperCase());
  }

  async function createPdfPreviewDataUrl(file) {
    try {
      const pdfjsLib = await loadPdfJsLibrary();
      const data = await file.arrayBuffer();
      const pdfDoc = await pdfjsLib.getDocument({ data }).promise;
      const page = await pdfDoc.getPage(1);
      const viewport = page.getViewport({ scale: 1 });
      const targetWidth = libraryDocumentPreviewSize;
      const scale = targetWidth / viewport.width;
      const scaledViewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(scaledViewport.width);
      canvas.height = Math.ceil(scaledViewport.height);
      const ctx = canvas.getContext('2d');
      if (!ctx) return '';
      await page.render({ canvasContext: ctx, viewport: scaledViewport }).promise;
      return canvas.toDataURL('image/jpeg', 0.82);
    } catch (error) {
      assistantLog('warn', 'library_pdf_preview_failed', { fileName: file?.name || 'pdf', reason: error?.message || 'pdf_preview_failed' });
      return '';
    }
  }

  async function buildVisionAttachments(files) {
    const selected = Array.from(files || []).filter((file) => isImageFile(file)).slice(0, maxLocalFilesPerPrompt);
    const readyNames = [], failedNames = [], attachments = [];
    for (const file of selected) {
      try {
        const url = await readFileAsDataUrl(file);
        if (!url.startsWith('data:image/')) { failedNames.push(file.name); continue; }
        attachments.push({ id: getFileAttachmentId(file, 'image'), type: 'image_url', name: file.name, url, size: Number(file.size || 0) || 0 });
        readyNames.push(file.name);
      } catch (error) { failedNames.push(file.name); }
    }
    return { attachments, readyNames, failedNames };
  }

  function loadTesseractLibrary() {
    if (window.Tesseract?.recognize) return Promise.resolve(window.Tesseract);
    if (tesseractLoaderPromise) return tesseractLoaderPromise;
    tesseractLoaderPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
      script.async = true;
      const integrity = SRI_HASHES[script.src];
      if (integrity) {
        script.integrity = integrity;
        script.crossOrigin = 'anonymous';
      }
      script.onload = () => window.Tesseract?.recognize ? resolve(window.Tesseract) : reject(new Error('ocr_library_missing'));
      script.onerror = () => reject(new Error('ocr_library_load_failed'));
      document.head.appendChild(script);
    });
    return tesseractLoaderPromise;
  }

  // Prétraitement OCR : niveaux de gris + binarisation par seuil d'Otsu, avec
  // auto-inversion si le fond est majoritairement sombre (Tesseract lit mieux
  // du texte sombre sur fond clair). Améliore nettement les scans de documents
  // (contraste net texte/fond). En cas d'échec (image atypique, canvas non
  // lisible), on renvoie la source d'origine — jamais de régression.
  function preprocessForOcr(drawable, width, height) {
    try {
      const w = width || drawable.width || drawable.naturalWidth;
      const h = height || drawable.height || drawable.naturalHeight;
      if (!w || !h) return drawable;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return drawable;
      ctx.drawImage(drawable, 0, 0, w, h);
      const imageData = ctx.getImageData(0, 0, w, h);
      const px = imageData.data;
      const gray = new Uint8ClampedArray(px.length / 4);
      const hist = new Array(256).fill(0);
      for (let i = 0, g = 0; i < px.length; i += 4, g += 1) {
        const lum = (px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114) | 0;
        gray[g] = lum;
        hist[lum] += 1;
      }
      const total = gray.length;
      let sum = 0;
      for (let t = 0; t < 256; t += 1) sum += t * hist[t];
      let sumB = 0;
      let wB = 0;
      let maxVar = -1;
      let threshold = 127;
      for (let t = 0; t < 256; t += 1) {
        wB += hist[t];
        if (wB === 0) continue;
        const wF = total - wB;
        if (wF === 0) break;
        sumB += t * hist[t];
        const mB = sumB / wB;
        const mF = (sum - sumB) / wF;
        const between = wB * wF * (mB - mF) * (mB - mF);
        if (between > maxVar) { maxVar = between; threshold = t; }
      }
      let lightCount = 0;
      for (let g = 0; g < total; g += 1) if (gray[g] > threshold) lightCount += 1;
      const darkBackground = lightCount < total / 2;
      for (let i = 0, g = 0; i < px.length; i += 4, g += 1) {
        const isLight = gray[g] > threshold;
        const value = darkBackground ? (isLight ? 0 : 255) : (isLight ? 255 : 0);
        px[i] = value;
        px[i + 1] = value;
        px[i + 2] = value;
        px[i + 3] = 255;
      }
      ctx.putImageData(imageData, 0, 0);
      return canvas;
    } catch (_) {
      return drawable;
    }
  }

  // Prépare une source d'OCR binarisée. Accepte un canvas (page PDF déjà
  // rendue) ou un File/Blob image (upload direct).
  async function prepareOcrSource(input) {
    if (typeof HTMLCanvasElement !== 'undefined' && input instanceof HTMLCanvasElement) {
      return preprocessForOcr(input, input.width, input.height);
    }
    try {
      const bitmap = await createImageBitmap(input);
      const processed = preprocessForOcr(bitmap, bitmap.width, bitmap.height);
      if (typeof bitmap.close === 'function') bitmap.close();
      return processed;
    } catch (_) {
      return input;
    }
  }

  async function extractTextFromImage(file, lang) {
    const Tesseract = await loadTesseractLibrary();
    const ocrLang = lang === 'en' ? 'eng' : 'fra+eng';
    const source = await prepareOcrSource(file);
    const result = await Tesseract.recognize(source, ocrLang);
    return String(result?.data?.text || '').replace(/\r/g, '').trim();
  }

  function loadPdfJsLibrary() {
    if (window.pdfjsLib?.getDocument) return Promise.resolve(window.pdfjsLib);
    if (pdfJsLoaderPromise) return pdfJsLoaderPromise;
    pdfJsLoaderPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      script.async = true;
      const integrity = SRI_HASHES[script.src];
      if (integrity) {
        script.integrity = integrity;
        script.crossOrigin = 'anonymous';
      }
      script.onload = () => {
        if (!window.pdfjsLib?.getDocument) { reject(new Error('pdfjs_missing')); return; }
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        resolve(window.pdfjsLib);
      };
      script.onerror = () => reject(new Error('pdfjs_load_failed'));
      document.head.appendChild(script);
    });
    return pdfJsLoaderPromise;
  }

  function buildDocumentContextBlock({ label, fileName, text, maxChars, meta = [] }) {
    const cleanText = String(text || '').replace(/\r/g, '').replace(/\n{4,}/g, '\n\n\n').trim();
    const truncated = cleanText.length > maxChars;
    const excerpt = truncated ? cleanText.slice(0, maxChars).trim() : cleanText;
    const chunkSize = 6000;
    const chunks = [];
    for (let start = 0; start < excerpt.length; start += chunkSize) {
      const chunk = excerpt.slice(start, start + chunkSize).trim();
      if (chunk) chunks.push(`--- Chunk ${chunks.length + 1} ---\n${chunk}`);
    }
    const metaLines = [
      `Fichier: ${fileName}`,
      `Type: ${label}`,
      `Caractères extraits: ${cleanText.length}`,
      truncated ? `Statut: contexte tronqué à ${maxChars} caractères` : 'Statut: contexte complet extrait côté navigateur',
      ...meta
    ];
    return `${metaLines.join('\n')}\n\n${chunks.join('\n\n') || '[empty file]'}`;
  }

  async function extractTextFromPdf(file, lang) {
    const pdfjsLib = await loadPdfJsLibrary();
    const data = await file.arrayBuffer();
    const pdfDoc = await pdfjsLib.getDocument({ data }).promise;
    const maxPages = Math.min(pdfDoc.numPages, 40);
    const textChunks = [];
    for (let pageNum = 1; pageNum <= maxPages; pageNum += 1) {
      const page = await pdfDoc.getPage(pageNum);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item) => item.str).join(' ').replace(/\s+/g, ' ').trim();
      if (pageText) textChunks.push(`Page ${pageNum}: ${pageText}`);
    }
    const extractedText = textChunks.join('\n\n').trim();
    if (extractedText) {
      return {
        text: extractedText,
        totalPages: pdfDoc.numPages,
        extractedPages: maxPages,
        ocrUsed: false
      };
    }
    // OCR (PDF scanné / sans couche texte) : plus lent que l'extraction texte
    // car Tesseract tourne dans le navigateur (~2-4 s/page). On plafonne à 20
    // pages — assez pour couvrir un portfolio complet tout en bornant les PDF
    // volumineux. Rendu à scale 2.0 (au lieu de 1.5) pour une meilleure
    // lisibilité OCR (réduit les caractères fragmentés).
    const ocrPages = Math.min(pdfDoc.numPages, 20);
    const ocrChunks = [];
    for (let pageNum = 1; pageNum <= ocrPages; pageNum += 1) {
      const page = await pdfDoc.getPage(pageNum);
      const viewport = page.getViewport({ scale: 2.0 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const context = canvas.getContext('2d');
      if (!context) continue;
      await page.render({ canvasContext: context, viewport }).promise;
      const ocrText = await extractTextFromImage(canvas, lang);
      if (ocrText) ocrChunks.push(`Page ${pageNum}: ${ocrText}`);
    }
    return {
      text: ocrChunks.join('\n\n').trim(),
      totalPages: pdfDoc.numPages,
      extractedPages: ocrPages,
      ocrUsed: true
    };
  }

  function loadMammothLibrary() {
    if (window.mammoth?.extractRawText) return Promise.resolve(window.mammoth);
    if (mammothLoaderPromise) return mammothLoaderPromise;
    mammothLoaderPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js';
      script.async = true;
      const integrity = SRI_HASHES[script.src];
      if (integrity) {
        script.integrity = integrity;
        script.crossOrigin = 'anonymous';
      }
      script.onload = () => window.mammoth?.extractRawText ? resolve(window.mammoth) : reject(new Error('mammoth_missing'));
      script.onerror = () => reject(new Error('mammoth_load_failed'));
      document.head.appendChild(script);
    });
    return mammothLoaderPromise;
  }

  function loadSheetJsLibrary() {
    if (window.XLSX?.read) return Promise.resolve(window.XLSX);
    if (sheetJsLoaderPromise) return sheetJsLoaderPromise;
    sheetJsLoaderPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
      script.async = true;
      const integrity = SRI_HASHES[script.src];
      if (integrity) {
        script.integrity = integrity;
        script.crossOrigin = 'anonymous';
      }
      script.onload = () => window.XLSX?.read ? resolve(window.XLSX) : reject(new Error('xlsx_missing'));
      script.onerror = () => reject(new Error('xlsx_load_failed'));
      document.head.appendChild(script);
    });
    return sheetJsLoaderPromise;
  }

  function loadJsZipLibrary() {
    if (window.JSZip?.loadAsync) return Promise.resolve(window.JSZip);
    if (jsZipLoaderPromise) return jsZipLoaderPromise;
    jsZipLoaderPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js';
      script.async = true;
      const integrity = SRI_HASHES[script.src];
      if (integrity) {
        script.integrity = integrity;
        script.crossOrigin = 'anonymous';
      }
      script.onload = () => window.JSZip?.loadAsync ? resolve(window.JSZip) : reject(new Error('jszip_missing'));
      script.onerror = () => reject(new Error('jszip_load_failed'));
      document.head.appendChild(script);
    });
    return jsZipLoaderPromise;
  }

  async function extractTextFromDocx(file) {
    const mammoth = await loadMammothLibrary();
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return String(result?.value || '').replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();
  }

  async function extractTextFromPowerPoint(file, language) {
    const JSZip = await loadJsZipLibrary();
    const zip = await JSZip.loadAsync(await file.arrayBuffer());
    const slideFiles = Object.keys(zip.files || {})
      .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
      .sort((a, b) => Number(a.match(/slide(\d+)\.xml/i)?.[1] || 0) - Number(b.match(/slide(\d+)\.xml/i)?.[1] || 0));
    const parser = new DOMParser();
    const slideTexts = [];
    for (const slideName of slideFiles.slice(0, 20)) {
      const xml = await zip.file(slideName)?.async('text');
      if (!xml) continue;
      const doc = parser.parseFromString(xml, 'application/xml');
      const texts = Array.from(doc.getElementsByTagName('a:t'))
        .map((node) => node.textContent || '')
        .map((value) => value.replace(/\s+/g, ' ').trim())
        .filter(Boolean);
      if (texts.length) {
        const slideNumber = Number(slideName.match(/slide(\d+)\.xml/i)?.[1] || slideTexts.length + 1);
        slideTexts.push(`${language === 'en' ? 'Slide' : 'Diapositive'} ${slideNumber}: ${texts.join(' | ')}`);
      }
    }
    return {
      text: slideTexts.join('\n\n').trim(),
      slideCount: slideFiles.length,
      extractedSlides: slideTexts.length
    };
  }

  function excelCellToText(value) {
    if (value === null || value === undefined) return '';
    if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10);
    if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '';
    if (typeof value === 'boolean') return value ? 'true' : 'false';
    return String(value).replace(/\r/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function isExcelRowEmpty(row) {
    return !Array.isArray(row) || !row.some((cell) => excelCellToText(cell));
  }

  function excelNumberFromCell(value) {
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    const text = excelCellToText(value)
      .replace(/\s/g, '')
      .replace(/[€$£%]/g, '')
      .replace(/,/g, '.');
    if (!text || !/^-?\d+(\.\d+)?$/.test(text)) return null;
    const number = Number(text);
    return Number.isFinite(number) ? number : null;
  }

  function formatExcelNumber(value) {
    if (!Number.isFinite(value)) return '';
    return String(Number(value.toFixed(4))).replace(/\.0+$/, '');
  }

  function makeExcelColumnLabels(headerRow, columnCount) {
    const seen = new Map();
    const labels = [];
    for (let index = 0; index < columnCount; index += 1) {
      const raw = excelCellToText(headerRow?.[index]) || `Col${index + 1}`;
      const base = raw.slice(0, 80);
      const count = seen.get(base) || 0;
      seen.set(base, count + 1);
      labels.push(count ? `${base}_${count + 1}` : base);
    }
    return labels;
  }

  function buildExcelRowText(rowNumber, row, columnLabels, maxColumns = 24) {
    const values = [];
    for (let index = 0; index < Math.min(columnLabels.length, maxColumns); index += 1) {
      const value = excelCellToText(row?.[index]);
      if (value) values.push(`${columnLabels[index]}=${value.slice(0, 140)}`);
    }
    const overflow = columnLabels.length > maxColumns ? ` | ... ${columnLabels.length - maxColumns} colonne(s) non affichée(s)` : '';
    return `L${rowNumber}: ${values.join(' | ') || '[ligne vide]'}${overflow}`;
  }

  function pickExcelWindowIndexes(dataRows, maxRows = 32) {
    const total = dataRows.length;
    if (total <= maxRows) return dataRows.map((entry) => entry.index);
    const selected = new Set();
    const first = Math.min(12, total);
    const last = Math.min(12, total - first);
    for (let i = 0; i < first; i += 1) selected.add(dataRows[i].index);
    const middleStart = Math.max(first, Math.floor(total / 2) - 4);
    for (let i = middleStart; i < Math.min(total - last, middleStart + 8); i += 1) selected.add(dataRows[i].index);
    for (let i = Math.max(first, total - last); i < total; i += 1) selected.add(dataRows[i].index);
    return Array.from(selected).sort((a, b) => a - b);
  }

  function appendExcelSection(lines, section, budget) {
    const currentLength = lines.reduce((sum, line) => sum + line.length + 1, 0);
    if (currentLength + section.length + 1 > budget) return false;
    lines.push(section);
    return true;
  }

  async function extractTextFromExcel(file, language) {
    const XLSX = await loadSheetJsLibrary();
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: 'array', cellDates: true });

    const sheetNames = workbook.SheetNames || [];
    if (!sheetNames.length) {
      return { text: '', sheetNames: [], sheetCount: 0, totalRows: 0 };
    }

    const isEnglish = language === 'en';
    const maxDetailedColumns = 80;
    const maxColumnsInRows = 24;
    const maxDetailedRowsCharsPerSheet = 65000;
    const sheetTexts = [];
    let totalRows = 0;
    let totalNonEmptyRows = 0;
    let detailedRowsWereLimited = false;

    for (let i = 0; i < sheetNames.length; i += 1) {
      const sheetName = sheetNames[i];
      const sheet = workbook.Sheets[sheetName];
      if (!sheet) continue;

      const sheetData = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
      if (!sheetData.length) continue;

      const nonEmptyEntries = sheetData
        .map((row, index) => ({ row, index }))
        .filter((entry) => !isExcelRowEmpty(entry.row));
      if (!nonEmptyEntries.length) continue;

      totalRows += sheetData.length;
      totalNonEmptyRows += nonEmptyEntries.length;
      const headerEntry = nonEmptyEntries.find((entry) => entry.index < 20) || nonEmptyEntries[0];
      const dataEntries = nonEmptyEntries.filter((entry) => entry.index > headerEntry.index);
      const columnCount = nonEmptyEntries.reduce((max, entry) => Math.max(max, Array.isArray(entry.row) ? entry.row.length : 0), 0);
      const columnLabels = makeExcelColumnLabels(headerEntry.row || [], columnCount);
      const analyzedColumnCount = Math.min(columnCount, maxDetailedColumns);
      const numericStats = [];
      const textStats = [];
      const emptyStats = [];
      const seenRows = new Set();
      let duplicateRows = 0;

      for (const entry of dataEntries) {
        const normalized = (entry.row || []).slice(0, columnCount).map(excelCellToText).join('\u001f');
        if (!normalized.trim()) continue;
        if (seenRows.has(normalized)) duplicateRows += 1;
        else seenRows.add(normalized);
      }

      for (let colIdx = 0; colIdx < analyzedColumnCount; colIdx += 1) {
        const label = columnLabels[colIdx] || `Col${colIdx + 1}`;
        const values = dataEntries.map((entry) => entry.row?.[colIdx]);
        const nonEmptyValues = values.map(excelCellToText).filter(Boolean);
        const emptyCount = Math.max(0, dataEntries.length - nonEmptyValues.length);
        if (emptyCount) emptyStats.push(`${label}: ${emptyCount}`);
        const numericValues = values.map(excelNumberFromCell).filter((value) => value !== null);
        if (numericValues.length >= 2 && numericValues.length >= Math.max(2, Math.floor(nonEmptyValues.length * 0.55))) {
          const sorted = [...numericValues].sort((a, b) => a - b);
          const sum = numericValues.reduce((total, value) => total + value, 0);
          const average = sum / numericValues.length;
          const median = sorted[Math.floor(sorted.length / 2)];
          numericStats.push(`${label}: n=${numericValues.length}, min=${formatExcelNumber(sorted[0])}, max=${formatExcelNumber(sorted[sorted.length - 1])}, moyenne=${formatExcelNumber(average)}, médiane=${formatExcelNumber(median)}`);
          continue;
        }
        if (nonEmptyValues.length >= 2) {
          const counts = new Map();
          for (const value of nonEmptyValues) {
            const key = value.slice(0, 90);
            counts.set(key, (counts.get(key) || 0) + 1);
            if (counts.size > 500) break;
          }
          const topValues = Array.from(counts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 4)
            .map(([value, count]) => `${value} (${count})`)
            .join(', ');
          const distinctCount = new Set(nonEmptyValues.map((value) => value.slice(0, 90))).size;
          textStats.push(`${label}: ${distinctCount} valeur(s) distincte(s)${topValues ? `, fréquentes: ${topValues}` : ''}`);
        }
      }

      const rowWindowIndexes = new Set(pickExcelWindowIndexes(dataEntries, 32));
      const previewRows = dataEntries
        .filter((entry) => rowWindowIndexes.has(entry.index))
        .map((entry) => buildExcelRowText(entry.index + 1, entry.row, columnLabels, maxColumnsInRows));

      const detailLines = [];
      let detailedRowsIncluded = 0;
      for (const entry of dataEntries) {
        const rowText = buildExcelRowText(entry.index + 1, entry.row, columnLabels, maxColumnsInRows);
        if (!appendExcelSection(detailLines, rowText, maxDetailedRowsCharsPerSheet)) {
          detailedRowsWereLimited = true;
          break;
        }
        detailedRowsIncluded += 1;
      }

      const sheetLines = [
        `${isEnglish ? 'Sheet' : 'Feuille'}: ${sheetName}`,
        `${isEnglish ? 'Analysis status' : 'Statut analyse'}: ${isEnglish ? 'all rows in this sheet were read in the browser before summarization' : 'toutes les lignes de cette feuille ont été parcourues côté navigateur avant synthèse'}`,
        `${isEnglish ? 'Size' : 'Taille'}: ${nonEmptyEntries.length} ${isEnglish ? 'non-empty rows' : 'lignes non vides'} (${dataEntries.length} ${isEnglish ? 'data rows after header' : 'lignes de données après en-tête'}), ${columnCount} ${isEnglish ? 'columns' : 'colonnes'}`,
        `${isEnglish ? 'Header row' : 'Ligne d’en-tête'}: L${headerEntry.index + 1}`,
        `${isEnglish ? 'Columns' : 'Colonnes'}: ${columnLabels.slice(0, maxDetailedColumns).join(' | ') || '[non détectées]'}${columnCount > maxDetailedColumns ? ` | ... ${columnCount - maxDetailedColumns} colonne(s) supplémentaire(s)` : ''}`,
        duplicateRows ? `${isEnglish ? 'Duplicate data rows' : 'Lignes de données doublonnées'}: ${duplicateRows}` : `${isEnglish ? 'Duplicate data rows' : 'Lignes de données doublonnées'}: 0`,
        numericStats.length ? `${isEnglish ? 'Numeric columns, calculated on all data rows' : 'Colonnes numériques, calculées sur toutes les lignes'}:\n- ${numericStats.join('\n- ')}` : '',
        textStats.length ? `${isEnglish ? 'Text/categorical columns, calculated on all data rows' : 'Colonnes texte/catégorielles, calculées sur toutes les lignes'}:\n- ${textStats.slice(0, 40).join('\n- ')}` : '',
        emptyStats.length ? `${isEnglish ? 'Empty cells by column' : 'Cellules vides par colonne'}:\n- ${emptyStats.slice(0, 40).join('\n- ')}` : '',
        previewRows.length ? `${isEnglish ? 'Representative rows (beginning, middle, end)' : 'Lignes représentatives (début, milieu, fin)'}:\n${previewRows.join('\n')}` : '',
        detailLines.length ? `${isEnglish ? 'Indexed detailed rows for retrieval' : 'Lignes détaillées indexées pour recherche'} (${detailedRowsIncluded}/${dataEntries.length}):\n${detailLines.join('\n')}` : ''
      ].filter(Boolean);

      sheetTexts.push(sheetLines.join('\n'));
    }

    const fullText = [
      `${isEnglish ? 'Workbook analysis' : 'Analyse du classeur'}: ${file.name}`,
      `${isEnglish ? 'Sheets read' : 'Feuilles lues'}: ${sheetNames.length}`,
      `${isEnglish ? 'Rows read before summarization' : 'Lignes parcourues avant synthèse'}: ${totalRows} (${totalNonEmptyRows} ${isEnglish ? 'non-empty' : 'non vides'})`,
      detailedRowsWereLimited
        ? (isEnglish
          ? 'Note: detailed row listing was reduced to stay within the prompt/storage budget; all row counts and column summaries above were still calculated from the full workbook.'
          : 'Note : la liste détaillée des lignes a été réduite pour rester dans le budget de contexte/stockage ; les comptages et synthèses de colonnes ci-dessus restent calculés sur le classeur complet.')
        : (isEnglish
          ? 'Note: detailed rows fit within the extraction budget.'
          : 'Note : les lignes détaillées tiennent dans le budget d’extraction.'),
      '',
      sheetTexts.join('\n\n')
    ].filter(Boolean).join('\n');

    return {
      text: fullText,
      sheetNames,
      sheetCount: sheetNames.length,
      totalRows,
      totalNonEmptyRows,
      detailedRowsWereLimited,
      extractedText: fullText.length
    };
  }

  async function buildLocalFileContext(files) {
    const selected = Array.from(files || []).slice(0, maxLocalFilesPerPrompt);
    const readableNames = [], unsupportedNames = [], failedNames = [], noTextNames = [], snippets = [], contextBlocks = [], attachments = [];
    for (const file of selected) {
      if (!isReadableTextFile(file)) {
        if (isPdfFile(file)) {
          try {
            const pdfResult = await extractTextFromPdf(file, currentLanguage);
            if (!pdfResult.text) { noTextNames.push(file.name); continue; }
            assistantLog('debug', 'pdf_extract_result', {
              fileName: file.name,
              totalPages: pdfResult.totalPages,
              extractedPages: pdfResult.extractedPages,
              ocrUsed: pdfResult.ocrUsed,
              extractedTextLength: pdfResult.text.length,
              extractedTextPreview: pdfResult.text.slice(0, 300)
            });
            const contextBlock = buildDocumentContextBlock({
              label: 'PDF',
              fileName: file.name,
              text: pdfResult.text,
              maxChars: maxDocumentCharsPerFile,
              meta: [
                `Pages du PDF: ${pdfResult.totalPages}`,
                `Pages extraites: ${pdfResult.extractedPages}`,
                `OCR utilisé: ${pdfResult.ocrUsed ? 'oui' : 'non'}`
              ]
            });
            snippets.push(contextBlock);
            contextBlocks.push({ id: getFileAttachmentId(file, 'file'), name: file.name, text: contextBlock });
            readableNames.push(file.name);
            attachments.push(buildAttachmentTelemetry(file, pdfResult.text.length));
            continue;
          } catch (error) { failedNames.push(file.name); continue; }
        }
        if (isDocxFile(file)) {
          try {
            const docxText = await extractTextFromDocx(file);
            assistantLog('debug', 'docx_extract_result', {
              fileName: file.name,
              extractedTextLength: docxText.length,
              extractedTextPreview: docxText.slice(0, 300)
            });
            if (!docxText) { noTextNames.push(file.name); continue; }
            const contextBlock = buildDocumentContextBlock({
              label: 'Word DOCX',
              fileName: file.name,
              text: docxText,
              maxChars: maxDocumentCharsPerFile
            });
            snippets.push(contextBlock);
            contextBlocks.push({ id: getFileAttachmentId(file, 'file'), name: file.name, text: contextBlock });
            readableNames.push(file.name);
            attachments.push(buildAttachmentTelemetry(file, docxText.length));
            continue;
          } catch (error) { failedNames.push(file.name); continue; }
        }
        if (isExcelFile(file)) {
          try {
            const excelResult = await extractTextFromExcel(file, currentLanguage);
            assistantLog('debug', 'excel_extract_result', {
              fileName: file.name,
              sheetCount: excelResult.sheetCount,
              sheetNames: excelResult.sheetNames,
              extractedTextLength: excelResult.text.length,
              extractedTextPreview: excelResult.text.slice(0, 300)
            });
            if (!excelResult.text) { noTextNames.push(file.name); continue; }
            const contextBlock = buildDocumentContextBlock({
              label: `Excel ${getFileExtension(file.name).toUpperCase()}`,
              fileName: file.name,
              text: excelResult.text,
              maxChars: maxExcelContextCharsPerFile,
              meta: [
                `${currentLanguage === 'en' ? 'Sheets' : 'Feuilles'}: ${excelResult.sheetCount}`,
                `${currentLanguage === 'en' ? 'Sheet names' : 'Noms des feuilles'}: ${excelResult.sheetNames.join(', ')}`,
                `${currentLanguage === 'en' ? 'Rows read before summarization' : 'Lignes parcourues avant synthèse'}: ${excelResult.totalRows || 0}`,
                `${currentLanguage === 'en' ? 'Non-empty rows' : 'Lignes non vides'}: ${excelResult.totalNonEmptyRows || 0}`,
                `${currentLanguage === 'en' ? 'Detailed row listing limited' : 'Liste détaillée des lignes limitée'}: ${excelResult.detailedRowsWereLimited ? 'oui' : 'non'}`
              ]
            });
            snippets.push(contextBlock);
            contextBlocks.push({ id: getFileAttachmentId(file, 'file'), name: file.name, text: contextBlock });
            readableNames.push(file.name);
            attachments.push(buildAttachmentTelemetry(file, excelResult.text.length));
            assistantLog('debug', 'excel_context_ready', {
              fileName: file.name,
              pendingFileContextLength: snippets.join('\n\n').length
            });
            continue;
          } catch (error) { failedNames.push(file.name); continue; }
        }
        if (isPowerPointFile(file)) {
          try {
            const pptResult = await extractTextFromPowerPoint(file, currentLanguage);
            assistantLog('debug', 'pptx_extract_result', {
              fileName: file.name,
              slideCount: pptResult.slideCount,
              extractedSlides: pptResult.extractedSlides,
              extractedTextLength: pptResult.text.length,
              extractedTextPreview: pptResult.text.slice(0, 300)
            });
            if (!pptResult.text) { noTextNames.push(file.name); continue; }
            const contextBlock = buildDocumentContextBlock({
              label: `PowerPoint ${getFileExtension(file.name).toUpperCase()}`,
              fileName: file.name,
              text: pptResult.text,
              maxChars: maxDocumentCharsPerFile,
              meta: [
                `${currentLanguage === 'en' ? 'Slides' : 'Diapositives'}: ${pptResult.slideCount}`,
                `${currentLanguage === 'en' ? 'Slides extracted' : 'Diapositives extraites'}: ${pptResult.extractedSlides}`
              ]
            });
            snippets.push(contextBlock);
            contextBlocks.push({ id: getFileAttachmentId(file, 'file'), name: file.name, text: contextBlock });
            readableNames.push(file.name);
            attachments.push(buildAttachmentTelemetry(file, pptResult.text.length));
            continue;
          } catch (error) { failedNames.push(file.name); continue; }
        }
        if (!isImageFile(file)) { unsupportedNames.push(file.name); continue; }
        try {
          const ocrText = await extractTextFromImage(file, currentLanguage);
          if (!ocrText) { noTextNames.push(file.name); continue; }
          const excerpt = ocrText.length > maxImageOcrCharsPerFile ? `${ocrText.slice(0, maxImageOcrCharsPerFile)}\n...[truncated]` : ocrText;
          const contextBlock = `Fichier image (OCR): ${file.name}\n${excerpt}`;
          snippets.push(contextBlock);
          contextBlocks.push({ id: getFileAttachmentId(file, 'image'), name: file.name, text: contextBlock });
          readableNames.push(file.name);
          continue;
        } catch (error) { failedNames.push(file.name); continue; }
      }
      try {
        const raw = await readFileAsText(file);
        const trimmed = raw.replace(/\r/g, '').trim();
        const excerpt = trimmed.length > maxTextCharsPerFile ? `${trimmed.slice(0, maxTextCharsPerFile)}\n...[truncated]` : trimmed;
        const contextBlock = `Fichier: ${file.name}\n${excerpt || '[empty file]'}`;
        snippets.push(contextBlock);
        contextBlocks.push({ id: getFileAttachmentId(file, 'file'), name: file.name, text: contextBlock });
        readableNames.push(file.name);
        const telemetry = buildAttachmentTelemetry(file, trimmed.length);
        if (telemetry) attachments.push(telemetry);
      } catch (error) { failedNames.push(file.name); }
    }
    return { context: snippets.join('\n\n'), contextBlocks, readableNames, unsupportedNames, failedNames, noTextNames, attachments: attachments.filter(Boolean) };
  }

  function normalizeKnowledgeText(text) {
    return String(text || '')
      .replace(/\r/g, '')
      .replace(/\t/g, ' ')
      .replace(/[ \u00a0]{2,}/g, ' ')
      .replace(/\n{4,}/g, '\n\n\n')
      .trim();
  }

  function buildKnowledgeDocumentId(fileName) {
    return `k_${Date.now().toString(36)}_${String(fileName || 'doc').replace(/[^a-z0-9]+/gi, '-').slice(0, 24).toLowerCase()}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function chunkKnowledgeText(text) {
    const source = normalizeKnowledgeText(text).slice(0, maxKnowledgeCharsPerDocument);
    const chunks = [];
    let start = 0;
    while (start < source.length && chunks.length < maxKnowledgeChunksPerDocument) {
      const hardEnd = Math.min(start + knowledgeChunkSize, source.length);
      let end = hardEnd;
      const nextBreak = source.slice(start, hardEnd).lastIndexOf('\n\n');
      if (nextBreak > 520) end = start + nextBreak;
      const chunk = source.slice(start, end).trim();
      if (chunk) chunks.push(chunk);
      if (end >= source.length) break;
      start = Math.max(end - knowledgeChunkOverlap, start + 1);
    }
    return chunks;
  }

  function stripKnowledgeDiacritics(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function getKnowledgeStopWords() {
    return new Set([
      'afin','ainsi','alors','apres','avec','avoir','cela','celle','celui','ces','cette','chez','comme','dans','des','donc','dont','elle','elles','entre','est','etre','eux','faire','fait','faut','ici','ils','les','leur','leurs','mais','mes','mon','nos','notre','nous','par','pas','peut','plus','pour','que','quel','quelle','quels','qui','quoi','sans','ses','son','sont','sur','tes','toi','ton','tous','tout','une','vos','votre','vous',
      'about','after','also','and','are','because','been','before','being','between','both','can','could','did','does','doing','each','for','from','had','has','have','how','into','its','more','most','not','our','out','should','such','than','that','the','their','them','then','there','these','they','this','those','through','was','were','what','when','where','which','who','will','with','would','you','your'
    ]);
  }

  function tokenizeKnowledgeText(text, limit = 1200) {
    const stopWords = getKnowledgeStopWords();
    const terms = stripKnowledgeDiacritics(text)
      .replace(/['’]/g, ' ')
      .match(/[a-z0-9]{3,}/g) || [];
    const filtered = [];
    for (const term of terms) {
      if (stopWords.has(term)) continue;
      filtered.push(term);
      if (filtered.length >= limit) break;
    }
    return filtered;
  }

  function getKnowledgeDocChunks(doc) {
    if (!Array.isArray(doc?.chunks)) return [];
    return doc.chunks.map((chunk) => String(chunk || '')).filter(Boolean);
  }

  function extractKnowledgeChunkLocator(chunk, kind, chunkIndex) {
    const text = String(chunk || '');
    const lowerKind = String(kind || '').toLowerCase();
    const pageMatch = text.match(/\bPage\s+(\d{1,5})\b/i);
    if (pageMatch) return `page ${pageMatch[1]}`;
    const slideMatch = text.match(/\b(?:Diapositive|Slide)\s+(\d{1,5})\b/i);
    if (slideMatch) return currentLanguage === 'en' ? `slide ${slideMatch[1]}` : `diapositive ${slideMatch[1]}`;
    const sheetMatch = text.match(/\b(?:Feuille|Sheet)\s*:\s*([^\n\r]{1,90})/i);
    if (sheetMatch) {
      const rowMatches = [...text.matchAll(/\bL(\d{1,7})\b/g)].map((match) => Number(match[1])).filter(Number.isFinite);
      const rowLabel = rowMatches.length
        ? `, L${Math.min(...rowMatches)}-${Math.max(...rowMatches)}`
        : '';
      return `${currentLanguage === 'en' ? 'sheet' : 'feuille'} ${sheetMatch[1].trim()}${rowLabel}`;
    }
    if (lowerKind === 'pdf') return `${currentLanguage === 'en' ? 'PDF excerpt' : 'extrait PDF'} ${chunkIndex + 1}`;
    if (lowerKind === 'powerpoint') return `${currentLanguage === 'en' ? 'slide excerpt' : 'extrait diaporama'} ${chunkIndex + 1}`;
    if (lowerKind === 'excel') return `${currentLanguage === 'en' ? 'workbook excerpt' : 'extrait classeur'} ${chunkIndex + 1}`;
    return `${currentLanguage === 'en' ? 'excerpt' : 'extrait'} ${chunkIndex + 1}`;
  }

  function buildKnowledgeRagIndex(chunks, doc = {}) {
    return (chunks || []).map((chunk, chunkIndex) => {
      const terms = tokenizeKnowledgeText(chunk, 900);
      const frequencies = new Map();
      terms.forEach((term) => frequencies.set(term, (frequencies.get(term) || 0) + 1));
      const topTerms = [...frequencies.entries()]
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .slice(0, 36)
        .map(([term, count]) => ({ term, count }));
      return {
        chunkIndex,
        locator: extractKnowledgeChunkLocator(chunk, doc.kind || doc.type, chunkIndex),
        termCount: terms.length,
        topTerms
      };
    });
  }

  function normalizeKnowledgeRagIndex(index, chunks, doc) {
    const normalized = Array.isArray(index)
      ? index.slice(0, maxKnowledgeChunksPerDocument).map((item, fallbackIndex) => ({
        chunkIndex: Number.isFinite(Number(item?.chunkIndex)) ? Number(item.chunkIndex) : fallbackIndex,
        locator: String(item?.locator || '').slice(0, 120),
        termCount: Number(item?.termCount) || 0,
        topTerms: Array.isArray(item?.topTerms)
          ? item.topTerms.slice(0, 36).map((termItem) => ({
            term: String(termItem?.term || '').slice(0, 48),
            count: Math.max(1, Math.min(999, Number(termItem?.count) || 1))
          })).filter((termItem) => termItem.term)
          : []
      }))
      : [];
    if (normalized.length !== chunks.length || normalized.some((item, indexPosition) => item.chunkIndex !== indexPosition || !item.topTerms.length)) {
      return buildKnowledgeRagIndex(chunks, doc);
    }
    return normalized;
  }

  function normalizeKnowledgeLibraryShape(value) {
    const documents = Array.isArray(value?.documents) ? value.documents : [];
    return {
      version: 1,
      savedAt: value?.savedAt || '',
      documents: documents
        .map((doc) => {
          const projectIds = normalizeDocumentProjectIds(doc);
          const normalizedDoc = {
            id: typeof doc?.id === 'string' ? doc.id : buildKnowledgeDocumentId(doc?.name),
            projectId: projectIds[0] || null,
            projectIds,
            name: String(doc?.name || 'document').slice(0, 160),
            type: String(doc?.type || 'Document').slice(0, 48),
            kind: String(doc?.kind || 'document').slice(0, 32),
            mimeType: String(doc?.mimeType || '').slice(0, 96),
            size: Number(doc?.size) || 0,
            importedAt: Number(doc?.importedAt) || Date.now(),
            updatedAt: Number(doc?.updatedAt) || Number(doc?.importedAt) || Date.now(),
            textLength: Number(doc?.textLength) || 0,
            hasOriginalFile: Boolean(doc?.hasOriginalFile),
            previewVersion: Number(doc?.previewVersion) || 1,
            previewText: String(doc?.previewText || '').slice(0, 360),
            previewDataUrl: String(doc?.previewDataUrl || '').startsWith('data:image/') && String(doc?.previewDataUrl || '').length <= maxStoredMediaDataUrlLength
              ? String(doc.previewDataUrl)
              : '',
            downloadDataUrl: String(doc?.downloadDataUrl || '').startsWith('data:image/') && String(doc?.downloadDataUrl || '').length <= maxStoredMediaDataUrlLength
              ? String(doc.downloadDataUrl)
              : '',
            chunks: Array.isArray(doc?.chunks)
              ? doc.chunks.map((chunk) => String(chunk || '').slice(0, knowledgeChunkSize + 200)).filter(Boolean).slice(0, maxKnowledgeChunksPerDocument)
              : []
          };
          if (normalizedDoc.previewVersion < libraryPreviewVersion) {
            if (!['pdf', 'image'].includes(normalizedDoc.kind)) normalizedDoc.previewDataUrl = '';
            normalizedDoc.previewVersion = libraryPreviewVersion;
          }
          normalizedDoc.ragIndex = normalizeKnowledgeRagIndex(doc?.ragIndex, normalizedDoc.chunks, normalizedDoc);
          return normalizedDoc;
        })
        .filter((doc) => doc.name && (doc.chunks.length || doc.previewDataUrl || doc.downloadDataUrl))
        .slice(0, maxKnowledgeDocuments)
    };
  }

  function loadKnowledgeLibrary() {
    try {
      const raw = localStorage.getItem(knowledgeLibraryStorageKey);
      knowledgeLibrary = raw ? normalizeKnowledgeLibraryShape(JSON.parse(raw)) : { version: 1, documents: [] };
    } catch (error) {
      assistantLog('warn', 'knowledge_library_load_failed', { reason: error?.message || 'invalid_local_storage_library' });
      knowledgeLibrary = { version: 1, documents: [] };
    }
    renderKnowledgeLibrary();
    scheduleVectorMigrationForExistingDocuments();
  }

  function saveKnowledgeLibrary() {
    try {
      knowledgeLibrary = normalizeKnowledgeLibraryShape({
        ...knowledgeLibrary,
        savedAt: new Date().toISOString()
      });
      localStorage.setItem(knowledgeLibraryStorageKey, JSON.stringify(knowledgeLibrary));
    } catch (error) {
      assistantLog('warn', 'knowledge_library_save_failed', { reason: error?.message || 'local_storage_unavailable' });
    }
    renderKnowledgeLibrary();
    scheduleDocumentSync();
  }

  function getKnowledgeDocumentById(docId) {
    return (knowledgeLibrary.documents || []).find((doc) => doc.id === docId) || null;
  }

  // Les images restent visibles sans texte ; pour un autre fichier, c'est à signaler.
  function isDocumentUnreadable(doc) {
    return !doc?.textLength && doc?.kind !== 'image';
  }

  function getLibraryDocumentMeta(doc) {
    const en = currentLanguage === 'en';
    const projectIds = getDocumentProjectIds(doc);
    const association = projectIds.length > 1
      ? `${projectIds.length} ${en ? 'projects' : 'projets'}`
      : projectIds.length === 1
        ? getProjectName(projectIds[0])
        : '';
    const type = doc.kind === 'image' ? 'Image' : doc.type;
    return [type, fileSizeLabel(doc.size), association].filter(Boolean).join(' · ');
  }

  function getLibraryDocumentAddedLabel(doc) {
    const date = new Date(doc?.importedAt || NaN);
    if (Number.isNaN(date.getTime())) return '';
    const en = currentLanguage === 'en';
    const locale = en ? 'en-GB' : 'fr-FR';
    const options = { day: 'numeric', month: 'short' };
    if (date.getFullYear() !== new Date().getFullYear()) options.year = 'numeric';
    const day = date.toLocaleDateString(locale, options);
    const time = date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
    return en ? `Added ${day} at ${time}` : `Ajouté le ${day} à ${time}`;
  }

  function getLibraryDocumentText(doc) {
    if (isDocumentUnreadable(doc)) {
      return currentLanguage === 'en'
        ? 'The assistant cannot read the text of this file. Export it as PDF or Word, then import it again.'
        : 'L’assistant ne peut pas lire le texte de ce fichier. Exporte-le en PDF ou en Word, puis importe-le à nouveau.';
    }
    const text = (doc.chunks || []).join('\n\n');
    if (doc.kind !== 'html') return text;
    const page = new DOMParser().parseFromString(text, 'text/html');
    page.querySelectorAll('script, style').forEach((node) => node.remove());
    return String(page.body?.textContent || '').replace(/\s*\n\s*/g, '\n').trim();
  }

  const iworkPreviewAttempts = new Set();

  // Documents importés avant la prise en charge de l'aperçu Pages, Keynote et Numbers.
  async function restoreIworkPreview(doc, container) {
    if (doc.previewDataUrl || !doc.hasOriginalFile || !isIworkType(doc.type) || iworkPreviewAttempts.has(doc.id)) return;
    iworkPreviewAttempts.add(doc.id);
    const original = await getKnowledgeOriginalFile(doc);
    const previewDataUrl = original?.blob ? await createIworkPreviewDataUrl(original.blob) : '';
    const current = getKnowledgeDocumentById(doc.id);
    if (!previewDataUrl || !current) return;
    current.previewDataUrl = previewDataUrl;
    saveKnowledgeLibrary();
    if (container.isConnected) renderLibraryDocumentThumb(current, container);
  }

  function renderLibraryDocumentThumb(doc, container) {
    container.innerHTML = '';
    container.classList.toggle('has-preview', Boolean(doc.previewDataUrl));
    if (!doc.previewDataUrl) {
      container.appendChild(createDocumentSheet(doc.kind === 'image' ? 'IMG' : doc.type, doc.kind));
      restoreIworkPreview(doc, container);
      return;
    }
    const image = document.createElement('img');
    image.className = 'ai-assistant-doc-image';
    image.src = doc.previewDataUrl;
    image.alt = '';
    image.loading = 'lazy';
    container.appendChild(image);
  }

  function createUnreadableWarning() {
    const warning = document.createElement('span');
    warning.className = 'ai-assistant-media-card-warning';
    warning.textContent = currentLanguage === 'en' ? 'Text not readable' : 'Texte non lisible';
    return warning;
  }

  function createLibraryDocumentCard(doc) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'ai-assistant-media-card';
    card.dataset.docId = doc.id;
    card.title = doc.name;

    const thumb = document.createElement('span');
    thumb.className = `ai-assistant-media-card-thumb ai-assistant-media-card-thumb-${doc.kind || 'document'}`;
    renderLibraryDocumentThumb(doc, thumb);

    const body = document.createElement('span');
    body.className = 'ai-assistant-media-card-body';

    const title = document.createElement('strong');
    title.textContent = doc.name;

    const meta = document.createElement('span');
    meta.className = 'ai-assistant-media-card-meta';
    meta.textContent = getLibraryDocumentMeta(doc);

    const added = document.createElement('span');
    added.className = 'ai-assistant-media-card-meta';
    added.textContent = getLibraryDocumentAddedLabel(doc);

    body.append(title, meta, added);
    if (isDocumentUnreadable(doc)) body.appendChild(createUnreadableWarning());
    card.append(thumb, body);
    return card;
  }

  function renderKnowledgeLibraryView() {
    if (!libraryGrid || !libraryEmpty) return;
    const docs = (knowledgeLibrary.documents || []).slice().sort((a, b) => b.importedAt - a.importedAt);
    libraryGrid.innerHTML = '';
    libraryGrid.classList.toggle('is-list', libraryLayoutMode === 'list');
    if (libraryLayoutGridButton) libraryLayoutGridButton.classList.toggle('is-active', libraryLayoutMode === 'grid');
    if (libraryLayoutListButton) libraryLayoutListButton.classList.toggle('is-active', libraryLayoutMode === 'list');
    libraryEmpty.textContent = activeLibraryStatus || i18n.libraryEmptyView;
    libraryEmpty.hidden = Boolean(docs.length) && !activeLibraryStatus;
    docs.forEach((doc) => libraryGrid.appendChild(createLibraryDocumentCard(doc)));
  }

  function setKnowledgeLibraryLayout(mode) {
    libraryLayoutMode = mode === 'list' ? 'list' : 'grid';
    try { localStorage.setItem(knowledgeLibraryLayoutStorageKey, libraryLayoutMode); } catch (error) {}
    renderKnowledgeLibraryView();
  }

  function renderKnowledgeLibrary() {
    const docs = knowledgeLibrary.documents || [];
    if (!docs.length) {
      if (libraryCount) libraryCount.textContent = i18n.libraryEmpty;
      if (libraryPanel) libraryPanel.hidden = true;
      if (libraryClearButton) libraryClearButton.hidden = true;
      renderKnowledgeLibraryView();
      return;
    }
    if (libraryPanel) libraryPanel.hidden = false;
    if (libraryCount) libraryCount.textContent = `${docs.length} document${docs.length > 1 ? 's' : ''}`;
    if (libraryClearButton) libraryClearButton.hidden = false;
    renderKnowledgeLibraryView();
  }

  async function deleteKnowledgeDocument(docId) {
    if (!docId) return;
    const removedDoc = (knowledgeLibrary.documents || []).find((doc) => doc.id === docId) || { id: docId };
    trackDeletedDocumentId(docId);
    knowledgeLibrary.documents = (knowledgeLibrary.documents || []).filter((doc) => doc.id !== docId);
    if (activePreviewDocId === docId) closeMediaPreview();
    if (activeLibraryMenuDocId === docId) closeLibraryCardMenu();
    activeLibraryStatus = i18n.libraryDeleted;
    await deleteKnowledgeOriginalFile(docId);
    deleteDocumentRemotely(docId);
    trackDocumentEvent('document_deleted', removedDoc);
    saveKnowledgeLibrary();
  }

  function getKnowledgeFileTypeLabel(file) {
    const extension = getFileExtension(file?.name).toUpperCase();
    if (isPdfFile(file)) return 'PDF';
    if (isDocxFile(file)) return 'DOCX';
    if (isExcelFile(file)) return extension || 'Excel';
    if (isPowerPointFile(file)) return extension || 'PowerPoint';
    if (isImageFile(file)) return 'Image';
    if (isReadableTextFile(file)) return extension || 'Texte';
    return extension || 'Document';
  }

  function getKnowledgeFileKind(file) {
    if (isPdfFile(file)) return 'pdf';
    if (isDocxFile(file)) return 'docx';
    if (isExcelFile(file)) return 'excel';
    if (isPowerPointFile(file)) return 'powerpoint';
    if (isImageFile(file)) return 'image';
    if (isReadableTextFile(file)) {
      const extension = getFileExtension(file?.name);
      if (extension === 'html' || extension === 'htm') return 'html';
      return 'text';
    }
    return 'document';
  }

  function buildFallbackKnowledgeExtraction(file, error) {
    const name = file?.name || 'document';
    const reason = String(error?.message || error || '').slice(0, 160);
    const kind = getKnowledgeFileKind(file);
    const type = getKnowledgeFileTypeLabel(file);
    return {
      name,
      mimeType: String(file?.type || ''),
      size: Number(file?.size) || 0,
      type,
      kind,
      text: '',
      previewDataUrl: '',
      downloadDataUrl: '',
      importWarning: reason
    };
  }

  function createStoredKnowledgeDocument(file, extracted, projectId = null, presetId = null) {
    const text = normalizeKnowledgeText(extracted?.text);
    const project = getProjectById(projectId);
    const fallbackText = [
      `Document importé dans la bibliothèque locale: ${extracted?.name || file?.name || 'document'}`,
      `Type: ${extracted?.type || getKnowledgeFileTypeLabel(file)}`,
      extracted?.size ? `Taille: ${fileSizeLabel(extracted.size)}` : '',
      !text ? 'Aucun texte exploitable n’a été extrait, mais le contenu reste disponible dans la galerie.' : ''
    ].filter(Boolean).join('\n');
    const chunks = chunkKnowledgeText(text || fallbackText);
    const doc = {
      id: presetId || buildKnowledgeDocumentId(file?.name),
      projectId: project?.id || null,
      projectIds: project?.id ? [project.id] : [],
      name: extracted?.name || file?.name || 'document',
      type: extracted?.type || getKnowledgeFileTypeLabel(file),
      importedAt: Date.now(),
      updatedAt: Date.now(),
      textLength: text.length,
      kind: extracted?.kind || getKnowledgeFileKind(file),
      mimeType: extracted?.mimeType || String(file?.type || ''),
      size: Number(extracted?.size) || Number(file?.size) || 0,
      hasOriginalFile: Boolean(extracted?.hasOriginalFile),
      previewVersion: libraryPreviewVersion,
      previewText: truncateText(text || fallbackText, 220),
      previewDataUrl: extracted?.previewDataUrl || '',
      downloadDataUrl: extracted?.downloadDataUrl || '',
      chunks
    };
    doc.ragIndex = buildKnowledgeRagIndex(chunks, doc);
    return doc;
  }

  async function extractKnowledgeDocumentFromFile(file) {
    const name = file?.name || 'document';
    const base = {
      name,
      mimeType: String(file?.type || ''),
      size: Number(file?.size) || 0
    };
    if (isPdfFile(file)) {
      const previewDataUrl = await createPdfPreviewDataUrl(file);
      try {
        const result = await extractTextFromPdf(file, currentLanguage);
        return { ...base, type: 'PDF', kind: 'pdf', text: result.text, previewDataUrl };
      } catch (error) {
        assistantLog('warn', 'library_pdf_extract_failed', { fileName: name, reason: error?.message || 'pdf_extract_failed' });
        return {
          ...base,
          type: 'PDF',
          kind: 'pdf',
          text: '',
          previewDataUrl
        };
      }
    }
    if (isDocxFile(file)) {
      try {
        const text = await extractTextFromDocx(file);
        return {
          ...base,
          type: 'DOCX',
          kind: 'docx',
          text
        };
      } catch (error) {
        assistantLog('warn', 'library_docx_extract_failed', { fileName: name, reason: error?.message || 'docx_extract_failed' });
        return { ...base, type: 'DOCX', kind: 'docx', text: '' };
      }
    }
    if (isExcelFile(file)) {
      try {
        const result = await extractTextFromExcel(file, currentLanguage);
        const type = getFileExtension(name).toUpperCase() || 'Excel';
        return {
          ...base,
          type,
          kind: 'excel',
          text: result.text
        };
      } catch (error) {
        assistantLog('warn', 'library_excel_extract_failed', { fileName: name, reason: error?.message || 'excel_extract_failed' });
        const type = getFileExtension(name).toUpperCase() || 'Excel';
        return { ...base, type, kind: 'excel', text: '' };
      }
    }
    if (isPowerPointFile(file)) {
      const type = getFileExtension(name).toUpperCase() || 'PPTX';
      try {
        const result = await extractTextFromPowerPoint(file, currentLanguage);
        return {
          ...base,
          type,
          kind: 'powerpoint',
          text: result.text
        };
      } catch (error) {
        assistantLog('warn', 'library_pptx_extract_failed', { fileName: name, reason: error?.message || 'pptx_extract_failed' });
        return { ...base, type, kind: 'powerpoint', text: '' };
      }
    }
    if (isImageFile(file)) {
      const dataUrl = await readFileAsDataUrl(file);
      const previewDataUrl = await createImageThumbnailDataUrl(dataUrl);
      let ocrText = '';
      try {
        ocrText = await extractTextFromImage(file, currentLanguage);
      } catch (error) {
        assistantLog('warn', 'library_image_ocr_failed', { fileName: name, reason: error?.message || 'ocr_failed' });
      }
      return {
        ...base,
        type: 'Image OCR',
        kind: 'image',
        text: ocrText,
        previewDataUrl: previewDataUrl || dataUrl,
        downloadDataUrl: dataUrl.length <= maxStoredMediaDataUrlLength ? dataUrl : ''
      };
    }
    if (isReadableTextFile(file)) {
      const text = await readFileAsText(file);
      const kind = getKnowledgeFileKind(file);
      const type = getFileExtension(name).toUpperCase() || 'Texte';
      return {
        ...base,
        type,
        kind,
        text
      };
    }
    const extracted = buildFallbackKnowledgeExtraction(file, new Error('unsupported_library_file'));
    if (isIworkType(extracted.type)) extracted.previewDataUrl = await createIworkPreviewDataUrl(file);
    return extracted;
  }

  // Les fichiers joints à un message restent consultables ensuite. Rien n'est remplacé : un
  // homonyme différent (« image.png » collée) est ajouté sous un autre nom.
  async function indexAttachedFiles(files, projectId) {
    for (const file of files) {
      try {
        const documents = knowledgeLibrary.documents || [];
        const known = documents.find((doc) => doc.name === file.name && Number(doc.size) === Number(file.size));
        if (known) {
          if (projectId) attachDocumentToProject(known, projectId);
          continue;
        }
        const extracted = await extractKnowledgeDocumentFromFile(file);
        if (!String(extracted?.text || '').trim()) continue;
        const doc = createStoredKnowledgeDocument(file, extracted, projectId, buildKnowledgeDocumentId(file.name));
        const taken = new Set((knowledgeLibrary.documents || []).map((item) => item.name));
        const [, base, extension = ''] = doc.name.match(/^(.*?)(\.[^.]*)?$/);
        for (let copy = 2; taken.has(doc.name); copy += 1) doc.name = `${base} (${copy})${extension}`;
        doc.hasOriginalFile = await putKnowledgeOriginalFile(doc.id, file);
        knowledgeLibrary.documents = [doc, ...(knowledgeLibrary.documents || [])].slice(0, maxKnowledgeDocuments);
        trackDocumentEvent('document_uploaded', doc, { mimeType: doc.mimeType, sizeBytes: doc.size });
        indexDocumentRemotely(doc);
      } catch (error) {
        assistantLog('warn', 'attachment_index_failed', { fileName: file?.name || 'document', reason: error?.message || 'unknown' });
      }
    }
    saveKnowledgeLibrary();
    renderKnowledgeLibrary();
    if (panel?.classList.contains('is-project-view')) renderProjectWorkspace();
  }

  async function importFilesToKnowledgeLibrary(files, projectId = null) {
    const selected = Array.from(files || []).slice(0, maxLocalFilesPerPrompt);
    if (!selected.length) return;
    const targetProject = getProjectById(projectId);
    activeLibraryStatus = i18n.libraryImporting;
    renderKnowledgeLibraryView();
    assistantLog('debug', 'library_import_start', {
      fileCount: selected.length,
      fileNames: selected.map((file) => file.name)
    });
    const loadingBubble = addMessage('bot', i18n.libraryImporting);
    const importedNames = [];
    const failedNames = [];
    try {
      for (const file of selected) {
        try {
          // Un seul id genere par fichier, reutilise pour tous les
          // evenements de telemetrie ET le document reellement indexe : les
          // 3 appels distincts a buildKnowledgeDocumentId() (un par
          // evenement + un dans createStoredKnowledgeDocument) produisaient
          // chacun un id different (Date.now()/Math.random() non
          // deterministes), donc aucun evenement document_uploaded ne
          // correspondait jamais au document reellement indexe cote
          // serveur — l'admin (buildDocumentList, worker-api.js) le
          // reconstruisait alors comme une ligne fantome separee, "Non
          // indexe", en plus de la vraie ligne indexee.
          const documentId = buildKnowledgeDocumentId(file?.name);
          trackDocumentEvent('document_uploaded', {
            id: documentId,
            name: file?.name,
            projectId: targetProject?.id || null
          }, {
            mimeType: String(file?.type || ''),
            sizeBytes: Number(file?.size) || 0
          });
          let extracted;
          try {
            trackDocumentEvent('document_parse_started', { id: documentId, name: file?.name, projectId: targetProject?.id || null });
            extracted = await extractKnowledgeDocumentFromFile(file);
          } catch (error) {
            assistantLog('warn', 'library_extract_total_failed', {
              fileName: file?.name || 'document',
              reason: error?.message || 'extract_failed'
            });
            extracted = buildFallbackKnowledgeExtraction(file, error);
          }
          const doc = createStoredKnowledgeDocument(file, extracted, targetProject?.id || null, documentId);
          doc.hasOriginalFile = await putKnowledgeOriginalFile(doc.id, file);
          // Un fichier remplacé doit aussi quitter l'index, sinon les deux versions répondent.
          (knowledgeLibrary.documents || [])
            .filter((existing) => existing.name === doc.name && existing.id !== doc.id)
            .forEach((existing) => deleteDocumentRemotely(existing.id));
          knowledgeLibrary.documents = [
            doc,
            ...(knowledgeLibrary.documents || []).filter((existing) => existing.name !== doc.name)
          ].slice(0, maxKnowledgeDocuments);
          trackDocumentEvent('document_parsed', doc, { textLength: doc.textLength, kind: doc.kind, importWarning: extracted?.importWarning || null });
          trackDocumentEvent('document_chunked', doc, { chunksCount: doc.chunks.length });
          indexDocumentRemotely(doc);
          importedNames.push(file.name);
        } catch (error) {
          assistantLog('error', 'library_import_document_failed', {
            fileName: file?.name || 'document',
            reason: error?.message || 'import_failed'
          });
          failedNames.push(file?.name || 'document');
        }
      }
      saveKnowledgeLibrary();
    } finally {
      loadingBubble?.remove?.();
    }
    assistantLog('debug', 'library_import_done', {
      importedCount: importedNames.length,
      failedCount: failedNames.length,
      storedDocuments: knowledgeLibrary.documents?.length || 0
    });
    activeLibraryStatus = importedNames.length
      ? ''
      : i18n.libraryImportErrorView;
    renderKnowledgeLibrary();
    if (targetProject && panel?.classList.contains('is-project-view')) renderProjectWorkspace();
    if (!isLibraryViewOpen && importedNames.length) addMessage('bot', `${i18n.libraryReady} ${importedNames.join(', ')}`);
    if (!isLibraryViewOpen && failedNames.length) addMessage('bot', `${i18n.libraryImportFailed} ${failedNames.join(', ')}`);
  }

  function normalizeKnowledgeTerms(text) {
    return tokenizeKnowledgeText(text, 48);
  }

  function extractKnowledgePhrases(text) {
    const normalized = stripKnowledgeDiacritics(text)
      .replace(/['’]/g, ' ')
      .replace(/[^a-z0-9\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!normalized) return [];
    const words = normalized.split(' ').filter(Boolean);
    const phrases = [];
    for (let size = 4; size >= 2; size -= 1) {
      for (let index = 0; index <= words.length - size; index += 1) {
        const phrase = words.slice(index, index + size).join(' ');
        const meaningfulTerms = tokenizeKnowledgeText(phrase, 8);
        if (meaningfulTerms.length >= Math.min(2, size)) phrases.push(phrase);
        if (phrases.length >= 12) return [...new Set(phrases)];
      }
    }
    return [...new Set(phrases)];
  }

  function countKnowledgeOccurrences(haystack, needle) {
    if (!haystack || !needle) return 0;
    let count = 0;
    let position = haystack.indexOf(needle);
    while (position !== -1 && count < 12) {
      count += 1;
      position = haystack.indexOf(needle, position + needle.length);
    }
    return count;
  }

  function scoreKnowledgeChunk(query, chunk, doc, ragMeta) {
    if (!query.terms.length) return null;
    const normalizedChunk = stripKnowledgeDiacritics(chunk).replace(/['’]/g, ' ');
    const normalizedDocName = stripKnowledgeDiacritics(doc?.name || '').replace(/['’]/g, ' ');
    const normalizedLocator = stripKnowledgeDiacritics(ragMeta?.locator || '');
    const topTermCounts = new Map((ragMeta?.topTerms || []).map((item) => [item.term, Number(item.count) || 1]));
    const matchedTerms = [];
    let score = 0;

    query.uniqueTerms.forEach((term) => {
      const indexedCount = topTermCounts.get(term) || 0;
      const chunkOccurrences = indexedCount || countKnowledgeOccurrences(normalizedChunk, term);
      const nameOccurrences = countKnowledgeOccurrences(normalizedDocName, term);
      const locatorOccurrences = countKnowledgeOccurrences(normalizedLocator, term);
      if (chunkOccurrences || nameOccurrences || locatorOccurrences) {
        matchedTerms.push(term);
        score += Math.min(chunkOccurrences, 8) * 2.2;
        score += Math.min(nameOccurrences, 3) * 3.5;
        score += Math.min(locatorOccurrences, 2) * 2.5;
      }
    });

    query.phrases.forEach((phrase) => {
      const phraseHits = countKnowledgeOccurrences(`${normalizedDocName}\n${normalizedLocator}\n${normalizedChunk}`, phrase);
      if (phraseHits) score += Math.min(phraseHits, 3) * (phrase.split(' ').length + 2);
    });

    if (!matchedTerms.length && score <= 0) return null;
    const coverage = matchedTerms.length / Math.max(1, query.uniqueTerms.length);
    const density = score / Math.max(1, Math.log((ragMeta?.termCount || 1) + 8));
    return {
      score: Number((density + coverage * 10).toFixed(3)),
      matchedTerms
    };
  }

  function getProjectRagDocuments(projectId, options = {}) {
    const projectDocs = getProjectDocuments(projectId);
    if (!options.includeGlobalLibrary) return projectDocs;
    const byId = new Map(projectDocs.map((doc) => [doc.id, doc]));
    (knowledgeLibrary.documents || []).forEach((doc) => {
      if (!byId.has(doc.id)) byId.set(doc.id, doc);
    });
    return Array.from(byId.values());
  }

  function buildDocumentChunks(doc) {
    return getKnowledgeDocChunks(doc).map((text, index) => ({
      id: `${doc.id || 'document'}::chunk-${index + 1}`,
      documentId: doc.id,
      projectId: getDocumentProjectId(doc),
      documentName: doc.name,
      text,
      index,
      createdAt: doc.importedAt || Date.now()
    }));
  }

  function buildStableRagSourceIds(docs) {
    // Identifiant stable par document, derive de l'ordre de l'onglet Sources
    // (meme ordre que getProjectDocuments), independant de la selection de
    // chunks d'une requete donnee. [S1] designe donc toujours le meme fichier.
    return new Map((docs || []).map((doc, index) => [doc.id, index + 1]));
  }

  async function searchProjectRag(queryText, projectId, options = {}) {
    const project = getProjectById(projectId);
    const docs = project ? getProjectRagDocuments(project.id, { includeGlobalLibrary: Boolean(options.includeGlobalLibrary) }) : [];
    if (project && docs.length && String(queryText || '').trim()) {
      const remote = await queryRagRemotely(queryText, project.id, options).catch(() => null);
      if (remote?.ok && Array.isArray(remote.selected)) {
        const sourceIds = buildStableRagSourceIds(docs);
        const docsById = new Map(docs.map((doc) => [doc.id, doc]));
        const mapped = remote.selected
          .map((item) => {
            const doc = docsById.get(item.documentId);
            if (!doc) return null;
            return {
              doc,
              chunk: item.text,
              chunkIndex: item.chunkIndex,
              locator: item.locator || '',
              score: item.score,
              matchedTerms: []
            };
          })
          .filter(Boolean);
        if (mapped.length) {
          return {
            selected: mapped,
            query: { terms: normalizeKnowledgeTerms(queryText), uniqueTerms: [], phrases: extractKnowledgePhrases(queryText) },
            docs,
            sourceIds,
            telemetry: { ...remote.telemetry, projectId: project.id, query_length: String(queryText || '').length }
          };
        }
      }
    }
    return searchProjectRagLocal(queryText, projectId, options);
  }

  function searchProjectRagLocal(queryText, projectId, options = {}) {
    const startedAt = performance.now();
    const project = getProjectById(projectId);
    const docs = project ? getProjectRagDocuments(project.id, { includeGlobalLibrary: Boolean(options.includeGlobalLibrary) }) : [];
    const sourceIds = buildStableRagSourceIds(docs);
    const maxPassages = Math.max(1, Math.min(8, Number(options.maxPassages) || 5));
    const telemetry = {
      projectId: project?.id || null,
      query_length: String(queryText || '').length,
      chunks_searched: 0,
      chunks_selected: 0,
      documents_used: 0,
      context_length: 0,
      duration_ms: 0
    };
    const terms = normalizeKnowledgeTerms(queryText);
    if (!project || !docs.length || !terms.length) {
      telemetry.duration_ms = Math.round(performance.now() - startedAt);
      return { selected: [], query: { terms: [], uniqueTerms: [], phrases: [] }, docs, sourceIds, telemetry };
    }
    const query = {
      terms,
      uniqueTerms: [...new Set(terms)].slice(0, 36),
      phrases: extractKnowledgePhrases(queryText)
    };
    const candidates = [];
    docs.forEach((doc) => {
      const chunks = getKnowledgeDocChunks(doc);
      telemetry.chunks_searched += chunks.length;
      const ragIndex = normalizeKnowledgeRagIndex(doc.ragIndex, chunks, doc);
      if (!Array.isArray(doc.ragIndex) || doc.ragIndex.length !== ragIndex.length) doc.ragIndex = ragIndex;
      chunks.forEach((chunk, chunkIndex) => {
        const ragMeta = ragIndex[chunkIndex] || {};
        const result = scoreKnowledgeChunk(query, chunk, doc, ragMeta);
        if (!result) return;
        candidates.push({
          doc,
          chunk,
          chunkIndex,
          locator: ragMeta.locator || extractKnowledgeChunkLocator(chunk, doc.kind || doc.type, chunkIndex),
          score: result.score,
          matchedTerms: result.matchedTerms
        });
      });
    });
    const selected = candidates
      .sort((a, b) => b.score - a.score || a.doc.name.localeCompare(b.doc.name) || a.chunkIndex - b.chunkIndex)
      .slice(0, maxPassages);
    telemetry.chunks_selected = selected.length;
    telemetry.documents_used = new Set(selected.map((item) => item.doc.id)).size;
    telemetry.context_length = selected.reduce((sum, item) => sum + String(item.chunk || '').length, 0);
    telemetry.duration_ms = Math.round(performance.now() - startedAt);
    return { selected, query, docs, sourceIds, telemetry };
  }

  function loadExternalScript(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) {
        if (existing.dataset.loaded === 'true') { resolve(); return; }
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error('script_load_failed')), { once: true });
        return;
      }
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      const integrity = SRI_HASHES[src];
      if (integrity) {
        script.integrity = integrity;
        script.crossOrigin = 'anonymous';
      }
      script.onload = () => { script.dataset.loaded = 'true'; resolve(); };
      script.onerror = () => reject(new Error('script_load_failed'));
      document.head.appendChild(script);
    });
  }

  function ensurePickerReady() {
    if (pickerReadyPromise) return pickerReadyPromise;
    pickerReadyPromise = loadExternalScript(DRIVE_PICKER_SCRIPT_URL)
      .then(() => new Promise((resolve, reject) => {
        if (!window.gapi?.load) { reject(new Error('gapi_missing')); return; }
        window.gapi.load('picker', {
          callback: () => resolve(),
          onerror: () => reject(new Error('picker_load_failed')),
          timeout: 5000,
          ontimeout: () => reject(new Error('picker_timeout')),
        });
      }));
    return pickerReadyPromise;
  }

  function ensureIdentityReady() {
    if (identityReadyPromise) return identityReadyPromise;
    identityReadyPromise = loadExternalScript(GOOGLE_IDENTITY_SCRIPT_URL).then(() => {
      if (!window.google?.accounts?.oauth2?.initTokenClient) throw new Error('google_identity_missing');
    });
    return identityReadyPromise;
  }

  function isDriveConfigured() {
    return Boolean(DRIVE_API_KEY && DRIVE_CLIENT_ID);
  }

  async function ensureDriveToken(forcePrompt = false) {
    await ensureIdentityReady();
    if (!driveTokenClient) {
      driveTokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: DRIVE_CLIENT_ID, scope: DRIVE_SCOPE, callback: () => {},
      });
    }
    return new Promise((resolve, reject) => {
      driveTokenClient.callback = (response) => {
        if (response?.access_token) { driveAccessToken = response.access_token; resolve(response.access_token); return; }
        reject(new Error('drive_token_missing'));
      };
      driveTokenClient.requestAccessToken({ prompt: forcePrompt || !driveAccessToken ? 'consent' : '' });
    });
  }

  function mapGoogleDocExport(meta) {
    const mime = String(meta?.mimeType || '');
    const map = {
      'application/vnd.google-apps.document': { mimeType: 'text/plain', ext: 'txt' },
      'application/vnd.google-apps.spreadsheet': { mimeType: 'text/csv', ext: 'csv' },
      'application/vnd.google-apps.presentation': { mimeType: 'text/plain', ext: 'txt' },
      'application/vnd.google-apps.drawing': { mimeType: 'image/png', ext: 'png' },
    };
    return map[mime] || null;
  }

  function sanitizeFilename(name, fallback = 'drive-file') {
    const safe = String(name || '').trim().replace(/[\\/:*?"<>|]/g, '_');
    return safe || fallback;
  }

  async function downloadDriveFile(doc, token) {
    const id = String(doc?.id || '').trim();
    const name = sanitizeFilename(doc?.name || 'drive-file');
    const mimeType = String(doc?.mimeType || '').trim();
    if (!id) throw new Error('drive_missing_id');
    const exportConf = mapGoogleDocExport({ mimeType });
    let url = '', resolvedMime = mimeType || 'application/octet-stream', resolvedName = name;
    if (exportConf) {
      url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}/export?mimeType=${encodeURIComponent(exportConf.mimeType)}`;
      resolvedMime = exportConf.mimeType;
      if (!/\.[a-z0-9]{2,5}$/i.test(resolvedName)) resolvedName = `${resolvedName}.${exportConf.ext}`;
    } else {
      url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?alt=media`;
    }
    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error(`drive_download_failed_${response.status}`);
    const blob = await response.blob();
    return new File([blob], resolvedName, { type: blob.type || resolvedMime, lastModified: Date.now() });
  }

  async function openDrivePicker() {
    await ensurePickerReady();
    const token = await ensureDriveToken(false).catch(() => ensureDriveToken(true));
    return new Promise((resolve, reject) => {
      const docsView = new window.google.picker.DocsView(window.google.picker.ViewId.DOCS)
        .setIncludeFolders(false).setSelectFolderEnabled(false);
      const pickerBuilder = new window.google.picker.PickerBuilder()
        .setDeveloperKey(DRIVE_API_KEY).setOAuthToken(token)
        .setOrigin(window.location.origin || `${window.location.protocol}//${window.location.host}`)
        .setTitle('Google Drive')
        .enableFeature(window.google.picker.Feature.MULTISELECT_ENABLED)
        .addView(docsView)
        .setCallback((data) => {
          if (!data?.action) return;
          if (data.action === window.google.picker.Action.PICKED) { resolve(Array.isArray(data.docs) ? data.docs : []); return; }
          if (data.action === window.google.picker.Action.CANCEL) { resolve([]); return; }
        });
      if (DRIVE_APP_ID) pickerBuilder.setAppId(DRIVE_APP_ID);
      pickerBuilder.build().setVisible(true);
    });
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const speechRecognition = SpeechRecognition ? new SpeechRecognition() : null;
  if (speechRecognition) {
    speechRecognition.lang = currentLanguage === 'en' ? 'en-US' : 'fr-FR';
    speechRecognition.interimResults = false;
    speechRecognition.maxAlternatives = 1;
  }

  function applyAssistantLanguage(lang) {
    currentLanguage = normalizeLanguage(lang) || getPreferredLanguage();
    if (currentLanguage !== 'en' && currentLanguage !== 'fr') currentLanguage = 'fr';
    i18n = getI18n(currentLanguage);
    if (input) input.placeholder = i18n.inputPlaceholder;
    if (scrollBottomButton) {
      scrollBottomButton.title = i18n.scrollBottom;
      scrollBottomButton.setAttribute('aria-label', i18n.scrollBottom);
    }
    if (expandButton) {
      const expanded = panel?.classList.contains('is-expanded');
      const label = expanded ? i18n.restoreTitle : i18n.maximizeTitle;
      expandButton.title = label;
      expandButton.setAttribute('aria-label', label);
    }
    if (attachToggle) { attachToggle.title = i18n.attach; attachToggle.setAttribute('aria-label', i18n.attach); }
    if (attachMenu) attachMenu.setAttribute('aria-label', i18n.attachMenu);
    const attachFileLabel = attachFileButton?.querySelector('span');
    if (attachFileLabel) attachFileLabel.textContent = i18n.attachFiles;
    const attachDriveLabel = attachDriveButton?.querySelector('span');
    if (attachDriveLabel) attachDriveLabel.textContent = i18n.attachDrive;
    if (sessionLabel) sessionLabel.textContent = i18n.recentDiscussions;
    if (sessionSearchInput) {
      sessionSearchInput.placeholder = i18n.searchConversations;
      sessionSearchInput.setAttribute('aria-label', i18n.searchConversations);
    }
    if (sessionSelect) sessionSelect.setAttribute('aria-label', i18n.historyLabel);
    if (sessionList) sessionList.setAttribute('aria-label', i18n.historyLabel);
    if (historyPanel) historyPanel.setAttribute('aria-label', i18n.historyLabel);
    if (historyToggleButton) {
      historyToggleButton.title = i18n.historyToggle;
      historyToggleButton.setAttribute('aria-label', i18n.historyToggle);
    }
    if (sessionNewButton) {
      sessionNewButton.title = i18n.newChat;
      sessionNewButton.setAttribute('aria-label', i18n.newChat);
      const label = sessionNewButton.querySelector('span');
      if (label) label.textContent = i18n.newChat;
    }
    if (sessionLibraryButton) {
      sessionLibraryButton.title = i18n.library;
      sessionLibraryButton.setAttribute('aria-label', i18n.library);
      const label = sessionLibraryButton.querySelector('span');
      if (label) label.textContent = i18n.library;
    }
    const projectsTitleLabel = projectsToggleButton?.querySelector('.ai-assistant-section-title');
    if (projectsTitleLabel) projectsTitleLabel.textContent = i18n.projects;
    if (projectCreateButton) {
      projectCreateButton.title = i18n.createProject;
      projectCreateButton.setAttribute('aria-label', i18n.createProject);
    }
    if (settingsOpenButton) {
      settingsOpenButton.title = i18n.settings;
      settingsOpenButton.setAttribute('aria-label', i18n.settings);
      const label = settingsOpenButton.querySelector('span:last-child');
      if (label) label.textContent = i18n.settings;
    }
    if (libraryView) libraryView.setAttribute('aria-label', i18n.library);
    if (libraryViewTitle) libraryViewTitle.textContent = i18n.libraryMediaTitle;
    if (libraryImportButton) {
      const label = libraryImportButton.querySelector('span');
      if (label) label.textContent = i18n.libraryImportAction;
    }
    if (libraryLayoutGridButton) libraryLayoutGridButton.textContent = i18n.libraryLayoutGrid;
    if (libraryLayoutListButton) libraryLayoutListButton.textContent = i18n.libraryLayoutList;
    if (libraryEmpty) libraryEmpty.textContent = i18n.libraryEmptyView;
    if (libraryClearButton) {
      libraryClearButton.title = i18n.libraryClearTitle;
      libraryClearButton.setAttribute('aria-label', i18n.libraryClearTitle);
      libraryClearButton.textContent = i18n.libraryClear;
    }
    if (libraryMenuShareButton) {
      const label = libraryMenuShareButton.querySelector('span:last-child');
      if (label) label.textContent = i18n.libraryShare;
    }
    if (libraryMenuChatButton) {
      const label = libraryMenuChatButton.querySelector('span:last-child');
      if (label) label.textContent = i18n.libraryShowInChat;
    }
    if (libraryMenuDeleteButton) {
      const label = libraryMenuDeleteButton.querySelector('span:last-child');
      if (label) label.textContent = i18n.libraryDelete;
    }
    if (mediaPreviewCopyButton) mediaPreviewCopyButton.textContent = i18n.libraryCopy;
    if (mediaPreviewShareButton) mediaPreviewShareButton.textContent = i18n.libraryShare;
    if (mediaPreviewDownloadButton) mediaPreviewDownloadButton.textContent = i18n.libraryDownload;
    if (mediaPreviewCloseButton) mediaPreviewCloseButton.setAttribute('aria-label', i18n.libraryPreviewClose);
    document.querySelector('.ai-assistant-project-sources-submenu')?.setAttribute('aria-label', i18n.projectSourcesLabel);
    document.querySelector('.ai-assistant-project-export-submenu')?.setAttribute('aria-label', i18n.projectExportLabel);
    document.getElementById('ai-assistant-settings-view')?.setAttribute('aria-label', i18n.settingsPanelLabel);
    if (sidebarResizeHandle) {
      sidebarResizeHandle.title = i18n.resizeSidebar;
      sidebarResizeHandle.setAttribute('aria-label', i18n.resizeSidebar);
    }
    if (sessionMenuRenameButton) {
      const label = sessionMenuRenameButton.querySelector('span');
      if (label) label.textContent = i18n.renameDiscussion;
    }
    if (sessionMenuExportButton) {
      const label = sessionMenuExportButton.querySelector('span');
      if (label) label.textContent = i18n.exportDiscussion;
    }
    if (sessionMenuDeleteButton) {
      const label = sessionMenuDeleteButton.querySelector('span');
      if (label) label.textContent = i18n.deleteDiscussion;
    }
    if (sessionExportButton) { sessionExportButton.title = i18n.exportChat; sessionExportButton.setAttribute('aria-label', i18n.exportChat); }
    if (sessionDeleteButton) { sessionDeleteButton.title = i18n.deleteChat; sessionDeleteButton.setAttribute('aria-label', i18n.deleteChat); }
    if (stopButton) { stopButton.title = i18n.stopRequest; stopButton.setAttribute('aria-label', i18n.stopRequest); }
    if (assistantSendButton) {
      assistantSendButton.title = i18n.send;
      assistantSendButton.setAttribute('aria-label', i18n.send);
      const sendIcon = assistantSendButton.querySelector('img');
      if (sendIcon) sendIcon.alt = i18n.send;
    }
    if (voiceSelect) { voiceSelect.title = i18n.voiceSelectLabel; voiceSelect.setAttribute('aria-label', i18n.voiceSelectLabel); }
    refreshBubbleActionLabels();
    if (syncDefaultSessionTitles()) saveSessionsState();
    renderSessionOptions();
    renderKnowledgeLibrary();
    setMicState(isListening);
    setTtsState(isVoiceOutputEnabled);
    if (speechRecognition) speechRecognition.lang = currentLanguage === 'en' ? 'en-US' : 'fr-FR';
    populateVoiceSelect(currentLanguage);
    renderCurrentConversation();

    // Rafraichit les libelles de la barre d'onglets projet + tout le contenu
    // de l'onglet actif (sinon la vue Projet restait figee en francais apres
    // un changement de langue depuis la pop-up compte).
    const projectTabLabels = {
      conversations: 'Conversations',
      sources: 'Sources',
      tasks: currentLanguage === 'en' ? 'Tasks' : 'Tâches',
      memory: currentLanguage === 'en' ? 'Memory' : 'Mémoire',
      rag: 'RAG',
      stats: currentLanguage === 'en' ? 'Statistics' : 'Statistiques',
      settings: currentLanguage === 'en' ? 'Settings' : 'Paramètres'
    };
    if (projectTabs) {
      projectTabs.setAttribute('aria-label', currentLanguage === 'en' ? 'Project sections' : 'Sections projet');
      projectTabs.querySelectorAll('button[data-project-tab]').forEach((button) => {
        const label = projectTabLabels[button.dataset.projectTab];
        if (label) button.textContent = label;
      });
    }
    const projectView = document.getElementById('ai-assistant-project-view');
    if (projectView) projectView.setAttribute('aria-label', currentLanguage === 'en' ? 'Project' : 'Projet');
    if (getActiveProject()) renderProjectWorkspace();
  }

  function buildSessionId() { return `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`; }

  function makeDefaultSession(projectId = null) {
    // Le rattachement a un projet est desormais explicite : une discussion creee
    // hors projet reste independante (projectId null) ; seule la creation depuis
    // la page d'un projet transmet son id.
    return { id: buildSessionId(), projectId: getProjectById(projectId)?.id || null, title: i18n.sessionDefault, customTitle: false, summary: '', createdAt: Date.now(), updatedAt: Date.now(), history: [] };
  }

  function isDefaultSessionTitle(title) {
    const normalized = typeof title === 'string' ? title.trim() : '';
    if (!normalized) return true;
    return normalized === getI18n('fr').sessionDefault || normalized === getI18n('en').sessionDefault;
  }

  function getSessionDisplayTitle(session) {
    const title = typeof session?.title === 'string' ? session.title.trim() : '';
    return isDefaultSessionTitle(title) ? i18n.sessionDefault : title;
  }

  function syncDefaultSessionTitles() {
    if (!sessionsState?.sessions?.length) return false;
    let hasChanged = false;
    sessionsState.sessions.forEach((session) => {
      if (isDefaultSessionTitle(session.title) && session.title !== i18n.sessionDefault) {
        session.title = i18n.sessionDefault;
        hasChanged = true;
      }
    });
    return hasChanged;
  }

  function normalizeSessionSummary(summary) {
    return typeof summary === 'string' ? summary.replace(/\s+/g, ' ').trim().slice(0, maxConversationSummaryLength) : '';
  }

  function buildConversationSummary(history) {
    const normalized = normalizeHistory(history);
    const userMessages = normalized.filter((entry) => entry.role === 'user');
    if (!userMessages.length) return '';

    const firstUser = userMessages[0]?.content || '';
    const latestUser = userMessages[userMessages.length - 1]?.content || '';
    const recentUserMessages = userMessages.slice(-5).map((entry) => compactTextForMemory(entry.content, 190));
    const assistantMessages = normalized.filter((entry) => entry.role === 'assistant');
    const latestAssistant = assistantMessages[assistantMessages.length - 1]?.content || '';

    const lines = currentLanguage === 'en'
      ? [
        `Initial user goal: ${compactTextForMemory(firstUser, 260)}`,
        `Latest user request: ${compactTextForMemory(latestUser, 260)}`,
        `Recent user topics: ${recentUserMessages.join(' | ')}`,
        latestAssistant ? `Last assistant answer summary: ${compactTextForMemory(latestAssistant, 260)}` : ''
      ]
      : [
        `Objectif initial utilisateur : ${compactTextForMemory(firstUser, 260)}`,
        `Dernière demande utilisateur : ${compactTextForMemory(latestUser, 260)}`,
        `Sujets récents utilisateur : ${recentUserMessages.join(' | ')}`,
        latestAssistant ? `Dernière réponse assistant, en bref : ${compactTextForMemory(latestAssistant, 260)}` : ''
      ];

    return lines.filter(Boolean).join('\n').slice(0, maxConversationSummaryLength);
  }

  function loadSessionsState() {
    let raw = '';
    try {
      raw = localStorage.getItem(conversationStorageKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed?.sessions)) return null;
      const sessions = parsed.sessions.map((s) => {
        const title = typeof s?.title === 'string' ? s.title.trim() : '';
        return {
          id: typeof s?.id === 'string' ? s.id : buildSessionId(),
          projectId: getProjectById(s?.projectId)?.id || null,
          title: isDefaultSessionTitle(title) ? i18n.sessionDefault : title,
          customTitle: Boolean(s?.customTitle && !isDefaultSessionTitle(title)),
          summary: normalizeSessionSummary(s?.summary),
          createdAt: Number(s?.createdAt) || Date.now(),
          updatedAt: Number(s?.updatedAt) || Date.now(),
          history: normalizeHistory(Array.isArray(s?.history) ? s.history : [])
        };
      }).slice(-maxStoredSessions);
      return { activeSessionId: typeof parsed?.activeSessionId === 'string' ? parsed.activeSessionId : '', sessions };
    } catch (error) {
      assistantLog('warn', 'history_load_failed', { reason: error?.message || 'invalid_local_storage_history' });
      try {
        if (raw) localStorage.setItem(conversationCorruptStorageKey, raw.slice(0, 250000));
        localStorage.removeItem(conversationStorageKey);
      } catch (storageError) {
        assistantLog('warn', 'history_corrupt_backup_failed', { reason: storageError?.message || 'local_storage_unavailable' });
      }
      return null;
    }
  }

  function saveSessionsState() {
    try {
      const compactState = {
        version: 2,
        savedAt: new Date().toISOString(),
        activeSessionId: sessionsState.activeSessionId,
        sessions: sessionsState.sessions.slice(0, maxStoredSessions).map((session) => ({
          ...session,
          projectId: getProjectById(session.projectId)?.id || null,
          title: typeof session.title === 'string' ? session.title.slice(0, 120) : i18n.sessionDefault,
          customTitle: Boolean(session.customTitle && !isDefaultSessionTitle(session.title)),
          summary: normalizeSessionSummary(session.summary),
          history: normalizeHistory(session.history)
        }))
      };
      localStorage.setItem(conversationStorageKey, JSON.stringify(compactState));
      sessionsState = compactState;
    } catch (error) {
      assistantLog('warn', 'history_save_failed', { reason: error?.message || 'local_storage_unavailable' });
      try {
        const emergencyState = {
          version: 2,
          savedAt: new Date().toISOString(),
          activeSessionId: sessionsState.activeSessionId,
          sessions: sessionsState.sessions.slice(0, 5).map((session) => ({
            ...session,
            projectId: getProjectById(session.projectId)?.id || null,
            summary: normalizeSessionSummary(session.summary),
            history: normalizeHistory(session.history).slice(-8)
          }))
        };
        localStorage.setItem(conversationStorageKey, JSON.stringify(emergencyState));
        sessionsState = emergencyState;
      } catch (fallbackError) {
        assistantLog('error', 'history_emergency_save_failed', { reason: fallbackError?.message || 'local_storage_unavailable' });
      }
    }
    scheduleConversationSync();
  }

  // ---------------------------------------------------------------------------
  // Synchronisation entre appareils : conversations, projets (sources/RAG/
  // memoire) et documents de bibliotheque. Voir handleConversationsGet/Push,
  // handleProjectsGet/Push, handleDocumentsGet/Push dans cloudflare/auth.js.
  // Strategie dernier-ecrit-gagne par element (updatedAt), suffisante pour un
  // usage personnel multi-appareils. Desactivee pour les visiteurs non
  // connectes et la connexion locale de test (dev), comme fetchSessionHistory/
  // revokeSession dans dbs-auth.js. Les fichiers originaux (binaire, IndexedDB)
  // et les data URL d'apercu/telechargement des documents restent locaux a
  // chaque appareil : trop volumineux pour ce canal de synchro JSON.
  // ---------------------------------------------------------------------------
  function syncApiBase() {
    return (String(window.DBS_API_BASE || '').trim().replace(/\/+$/, '')) || 'https://api.digitalblueskye.com';
  }

  function canSyncWithServer() {
    try {
      // Meme exclusion que fetchSessionHistory/revokeSession dans dbs-auth.js :
      // la connexion locale de test (dev) n'a pas de vraie session cote
      // api.digitalblueskye.com, l'appel echouerait systematiquement en 401.
      const isFakeDevSession = /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)
        && Boolean(localStorage.getItem('dbs_dev_session'));
      return Boolean(window.DBSAuth?.isAuthenticated?.()) && !isFakeDevSession;
    } catch (_) {
      return false;
    }
  }
  // Alias historique (conversations) conserve pour lisibilite locale.
  const conversationsApiBase = syncApiBase;
  const canSyncConversations = canSyncWithServer;

  // Fonction (et non une const figee) : storageScope change au changement de
  // compte (voir l'ecouteur 'dbs-auth-changed' plus haut), la cle doit suivre.
  function conversationDeletedIdsStorageKey() {
    return `ai_assistant_conversations_deleted_v1::${storageScope}`;
  }
  let pendingDeletedSessionIds = [];
  function reloadPendingDeletedSessionIds() {
    try {
      const parsed = JSON.parse(localStorage.getItem(conversationDeletedIdsStorageKey()) || '[]');
      pendingDeletedSessionIds = Array.isArray(parsed) ? parsed : [];
    } catch (_) { pendingDeletedSessionIds = []; }
  }
  reloadPendingDeletedSessionIds();

  function trackDeletedSessionId(sessionId) {
    if (!sessionId || pendingDeletedSessionIds.includes(sessionId)) return;
    pendingDeletedSessionIds.push(sessionId);
    try { localStorage.setItem(conversationDeletedIdsStorageKey(), JSON.stringify(pendingDeletedSessionIds)); } catch (_) { /* no-op */ }
  }

  // Ids de conversations deja vus dans une reponse serveur au moins une fois
  // sur cet appareil : sert a detecter une suppression faite sur un AUTRE
  // appareil (l'id disparait du GET) sans jamais purger a tort un element
  // local cree hors-ligne pas encore pousse (voir pullConversationsFromServer).
  function knownSyncedSessionIdsStorageKey() {
    return `ai_assistant_conversations_known_v1::${storageScope}`;
  }
  let knownSyncedSessionIds = new Set();
  function reloadKnownSyncedSessionIds() {
    try {
      const parsed = JSON.parse(localStorage.getItem(knownSyncedSessionIdsStorageKey()) || '[]');
      knownSyncedSessionIds = new Set(Array.isArray(parsed) ? parsed : []);
    } catch (_) { knownSyncedSessionIds = new Set(); }
  }
  reloadKnownSyncedSessionIds();
  function saveKnownSyncedSessionIds() {
    try { localStorage.setItem(knownSyncedSessionIdsStorageKey(), JSON.stringify(Array.from(knownSyncedSessionIds))); } catch (_) { /* no-op */ }
  }

  let lastConversationPushAt = 0;
  let conversationSyncTimer = null;
  let conversationSyncInFlight = false;

  function scheduleConversationSync() {
    if (!canSyncConversations()) return;
    window.clearTimeout(conversationSyncTimer);
    conversationSyncTimer = window.setTimeout(() => { pushConversationsToServer(); }, 2500);
  }

  async function pushConversationsToServer() {
    if (!canSyncConversations() || conversationSyncInFlight) return;
    const deletedIds = pendingDeletedSessionIds.slice();
    const changed = sessionsState.sessions.filter((session) => session.updatedAt > lastConversationPushAt);
    if (!changed.length && !deletedIds.length) return;
    const requestStartedAt = Date.now();
    conversationSyncInFlight = true;
    try {
      const res = await fetch(`${conversationsApiBase()}/ai/conversations/push`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessions: changed, deletedIds })
      });
      const data = await res.json().catch(() => ({}));
      if (data?.ok) {
        lastConversationPushAt = requestStartedAt;
        pendingDeletedSessionIds = pendingDeletedSessionIds.filter((id) => !deletedIds.includes(id));
        try { localStorage.setItem(conversationDeletedIdsStorageKey(), JSON.stringify(pendingDeletedSessionIds)); } catch (_) { /* no-op */ }
      }
    } catch (_) {
      // best-effort : la prochaine synchro (debounce suivant, focus, reconnexion) reessaiera.
    } finally {
      conversationSyncInFlight = false;
    }
  }

  async function pullConversationsFromServer() {
    if (!canSyncConversations()) return;
    let data;
    try {
      const res = await fetch(`${conversationsApiBase()}/ai/conversations`, { credentials: 'include' });
      data = await res.json().catch(() => ({}));
    } catch (_) {
      return;
    }
    if (!data?.ok || !Array.isArray(data.sessions)) return;

    let hasChanged = false;
    const localById = new Map(sessionsState.sessions.map((s) => [s.id, s]));
    const serverIds = new Set(data.sessions.map((s) => s.id));

    data.sessions.forEach((serverSession) => {
      const local = localById.get(serverSession.id);
      if (!local) {
        sessionsState.sessions.push(serverSession);
        localById.set(serverSession.id, serverSession);
        hasChanged = true;
        return;
      }
      // Ne jamais ecraser une conversation active dont la copie locale a plus
      // de messages que celle du serveur (ex. reponse en cours de generation
      // qui n'a pas encore ete poussee) : protection minimale contre une
      // synchro concurrente pendant une conversation en cours.
      const localHistoryLength = Array.isArray(local.history) ? local.history.length : 0;
      const serverHistoryLength = Array.isArray(serverSession.history) ? serverSession.history.length : 0;
      if (serverSession.updatedAt > local.updatedAt && serverHistoryLength >= localHistoryLength) {
        Object.assign(local, serverSession);
        hasChanged = true;
      }
    });

    // Propage les suppressions faites sur un autre appareil : un id deja vu
    // dans un GET precedent mais absent de celui-ci a ete supprime ailleurs.
    // Jamais applique a la conversation active (evite de faire disparaitre
    // sous les yeux de l'utilisateur ce qu'il est en train de lire/ecrire) ni
    // aux ids jamais encore confirmes par le serveur (creation locale hors-
    // ligne pas encore poussee).
    const beforeCount = sessionsState.sessions.length;
    sessionsState.sessions = sessionsState.sessions.filter((s) => (
      serverIds.has(s.id) || !knownSyncedSessionIds.has(s.id) || s.id === sessionsState.activeSessionId
    ));
    if (sessionsState.sessions.length !== beforeCount) hasChanged = true;

    knownSyncedSessionIds = serverIds;
    saveKnownSyncedSessionIds();

    sessionsState.sessions = sessionsState.sessions.slice(0, maxStoredSessions);
    if (!sessionsState.sessions.some((s) => s.id === sessionsState.activeSessionId)) {
      sessionsState.activeSessionId = sessionsState.sessions[0]?.id || sessionsState.activeSessionId;
    }
    if (hasChanged) {
      saveSessionsState();
      renderSessionOptions();
      renderCurrentConversation();
    }
  }

  // --- Projets (nom, description, memoire, reglages RAG) -------------------
  function projectDeletedIdsStorageKey() {
    return `ai_assistant_projects_deleted_v1::${storageScope}`;
  }
  let pendingDeletedProjectIds = [];
  function reloadPendingDeletedProjectIds() {
    try {
      const parsed = JSON.parse(localStorage.getItem(projectDeletedIdsStorageKey()) || '[]');
      pendingDeletedProjectIds = Array.isArray(parsed) ? parsed : [];
    } catch (_) { pendingDeletedProjectIds = []; }
  }
  reloadPendingDeletedProjectIds();

  function trackDeletedProjectId(projectId) {
    if (!projectId || pendingDeletedProjectIds.includes(projectId)) return;
    pendingDeletedProjectIds.push(projectId);
    try { localStorage.setItem(projectDeletedIdsStorageKey(), JSON.stringify(pendingDeletedProjectIds)); } catch (_) { /* no-op */ }
  }

  let lastProjectPushAt = 0;
  let projectSyncTimer = null;
  let projectSyncInFlight = false;

  function scheduleProjectSync() {
    if (!canSyncWithServer()) return;
    window.clearTimeout(projectSyncTimer);
    projectSyncTimer = window.setTimeout(() => { pushProjectsToServer(); }, 2500);
  }

  async function pushProjectsToServer() {
    if (!canSyncWithServer() || projectSyncInFlight) return;
    const deletedIds = pendingDeletedProjectIds.slice();
    const changed = (projectsState.projects || []).filter((project) => project.updatedAt > lastProjectPushAt);
    if (!changed.length && !deletedIds.length) return;
    const requestStartedAt = Date.now();
    projectSyncInFlight = true;
    try {
      const res = await fetch(`${syncApiBase()}/ai/projects/push`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projects: changed, deletedIds })
      });
      const data = await res.json().catch(() => ({}));
      if (data?.ok) {
        lastProjectPushAt = requestStartedAt;
        pendingDeletedProjectIds = pendingDeletedProjectIds.filter((id) => !deletedIds.includes(id));
        try { localStorage.setItem(projectDeletedIdsStorageKey(), JSON.stringify(pendingDeletedProjectIds)); } catch (_) { /* no-op */ }
      }
    } catch (_) {
      // best-effort : la prochaine synchro reessaiera.
    } finally {
      projectSyncInFlight = false;
    }
  }

  // Meme mecanisme que knownSyncedSessionIds ci-dessus, pour les projets.
  function knownSyncedProjectIdsStorageKey() {
    return `ai_assistant_projects_known_v1::${storageScope}`;
  }
  let knownSyncedProjectIds = new Set();
  function reloadKnownSyncedProjectIds() {
    try {
      const parsed = JSON.parse(localStorage.getItem(knownSyncedProjectIdsStorageKey()) || '[]');
      knownSyncedProjectIds = new Set(Array.isArray(parsed) ? parsed : []);
    } catch (_) { knownSyncedProjectIds = new Set(); }
  }
  reloadKnownSyncedProjectIds();
  function saveKnownSyncedProjectIds() {
    try { localStorage.setItem(knownSyncedProjectIdsStorageKey(), JSON.stringify(Array.from(knownSyncedProjectIds))); } catch (_) { /* no-op */ }
  }

  async function pullProjectsFromServer() {
    if (!canSyncWithServer()) return;
    let data;
    try {
      const res = await fetch(`${syncApiBase()}/ai/projects`, { credentials: 'include' });
      data = await res.json().catch(() => ({}));
    } catch (_) {
      return;
    }
    if (!data?.ok || !Array.isArray(data.projects)) return;

    let hasChanged = false;
    const localById = new Map((projectsState.projects || []).map((p) => [p.id, p]));
    const serverIds = new Set(data.projects.map((p) => p.id));

    data.projects.forEach((serverProject) => {
      const local = localById.get(serverProject.id);
      if (!local) {
        projectsState.projects.push(normalizeProject(serverProject));
        localById.set(serverProject.id, serverProject);
        hasChanged = true;
        return;
      }
      if (serverProject.updatedAt > local.updatedAt) {
        Object.assign(local, normalizeProject(serverProject, local));
        hasChanged = true;
      }
    });

    // Propage les suppressions faites sur un autre appareil (voir le
    // commentaire equivalent dans pullConversationsFromServer). Le projet
    // actif est protege : sa disparition retombe sur "Aucun projet" au
    // prochain pull une fois que l'utilisateur en aura choisi un autre.
    const beforeCount = projectsState.projects.length;
    projectsState.projects = (projectsState.projects || []).filter((p) => (
      serverIds.has(p.id) || !knownSyncedProjectIds.has(p.id) || p.id === projectsState.activeProjectId
    ));
    if (projectsState.projects.length !== beforeCount) hasChanged = true;

    knownSyncedProjectIds = serverIds;
    saveKnownSyncedProjectIds();

    if (!projectsState.projects.some((p) => p.id === projectsState.activeProjectId)) {
      projectsState.activeProjectId = projectsState.projects[0]?.id || '';
    }
    if (hasChanged) {
      saveProjectsState();
      renderProjectList();
      if (panel?.classList.contains('is-project-view')) renderProjectWorkspace();
    }
  }

  // --- Documents / sources (texte extrait + chunks RAG, pas les binaires) --
  function documentDeletedIdsStorageKey() {
    return `ai_assistant_documents_deleted_v1::${storageScope}`;
  }
  let pendingDeletedDocumentIds = [];
  function reloadPendingDeletedDocumentIds() {
    try {
      const parsed = JSON.parse(localStorage.getItem(documentDeletedIdsStorageKey()) || '[]');
      pendingDeletedDocumentIds = Array.isArray(parsed) ? parsed : [];
    } catch (_) { pendingDeletedDocumentIds = []; }
  }
  reloadPendingDeletedDocumentIds();

  function trackDeletedDocumentId(documentId) {
    if (!documentId || pendingDeletedDocumentIds.includes(documentId)) return;
    pendingDeletedDocumentIds.push(documentId);
    try { localStorage.setItem(documentDeletedIdsStorageKey(), JSON.stringify(pendingDeletedDocumentIds)); } catch (_) { /* no-op */ }
  }

  let lastDocumentPushAt = 0;
  let documentSyncTimer = null;
  let documentSyncInFlight = false;

  function scheduleDocumentSync() {
    if (!canSyncWithServer()) return;
    window.clearTimeout(documentSyncTimer);
    documentSyncTimer = window.setTimeout(() => { pushDocumentsToServer(); }, 2500);
  }

  // Meme plafond que ORIGINAL_DATA_URL_MAX_LENGTH cote serveur
  // (cloudflare/auth.js) : au-dela, le fichier original n'est pas
  // synchronise, seul le texte extrait l'est (comportement precedent).
  const originalDataUrlMaxLength = maxStoredMediaDataUrlLength;

  // Lit le fichier original localement stocke (IndexedDB) pour un document,
  // en data URL, uniquement s'il reste sous le plafond de synchro - sinon
  // retourne '' (le serveur retombera sur le texte extrait au telechargement
  // depuis un autre appareil, comme avant ce correctif).
  async function readDocumentOriginalDataUrlForSync(doc) {
    if (!doc?.hasOriginalFile) return '';
    try {
      const original = await getKnowledgeOriginalFile(doc);
      if (!original?.blob || original.blob.size > originalDataUrlMaxLength) return '';
      const dataUrl = await readFileAsDataUrl(original.blob);
      return dataUrl.length <= originalDataUrlMaxLength ? dataUrl : '';
    } catch (_) {
      return '';
    }
  }

  async function pushDocumentsToServer() {
    if (!canSyncWithServer() || documentSyncInFlight) return;
    const deletedIds = pendingDeletedDocumentIds.slice(0, 40);
    const changed = (knowledgeLibrary.documents || []).filter((doc) => doc.updatedAt > lastDocumentPushAt);
    if (!changed.length && !deletedIds.length) return;
    const requestStartedAt = Date.now();
    documentSyncInFlight = true;
    try {
      const documentsPayload = await Promise.all(changed.map(async (doc) => ({
        id: doc.id, projectIds: doc.projectIds, name: doc.name, type: doc.type, kind: doc.kind,
        mimeType: doc.mimeType, size: doc.size, importedAt: doc.importedAt, updatedAt: doc.updatedAt,
        textLength: doc.textLength, previewText: doc.previewText, chunks: doc.chunks,
        // Fichier original : envoye seulement si stocke localement sur cet
        // appareil et sous le plafond de taille (voir readDocumentOriginalDataUrlForSync).
        originalDataUrl: await readDocumentOriginalDataUrlForSync(doc)
      })));
      const res = await fetch(`${syncApiBase()}/ai/documents/push`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        // previewDataUrl/downloadDataUrl et ragIndex volontairement omis : voir
        // le commentaire en tete de la table ai_documents (cloudflare/auth.js).
        body: JSON.stringify({
          documents: documentsPayload,
          deletedIds
        })
      });
      const data = await res.json().catch(() => ({}));
      if (data?.ok) {
        lastDocumentPushAt = requestStartedAt;
        pendingDeletedDocumentIds = pendingDeletedDocumentIds.filter((id) => !deletedIds.includes(id));
        try { localStorage.setItem(documentDeletedIdsStorageKey(), JSON.stringify(pendingDeletedDocumentIds)); } catch (_) { /* no-op */ }
        if (pendingDeletedDocumentIds.length) scheduleDocumentSync();
      }
    } catch (_) {
      // best-effort : la prochaine synchro reessaiera.
    } finally {
      documentSyncInFlight = false;
    }
  }

  // Meme mecanisme que knownSyncedSessionIds ci-dessus, pour les documents.
  function knownSyncedDocumentIdsStorageKey() {
    return `ai_assistant_documents_known_v1::${storageScope}`;
  }
  let knownSyncedDocumentIds = new Set();
  function reloadKnownSyncedDocumentIds() {
    try {
      const parsed = JSON.parse(localStorage.getItem(knownSyncedDocumentIdsStorageKey()) || '[]');
      knownSyncedDocumentIds = new Set(Array.isArray(parsed) ? parsed : []);
    } catch (_) { knownSyncedDocumentIds = new Set(); }
  }
  reloadKnownSyncedDocumentIds();
  function saveKnownSyncedDocumentIds() {
    try { localStorage.setItem(knownSyncedDocumentIdsStorageKey(), JSON.stringify(Array.from(knownSyncedDocumentIds))); } catch (_) { /* no-op */ }
  }

  async function pullDocumentsFromServer() {
    if (!canSyncWithServer()) return;
    let data;
    try {
      const res = await fetch(`${syncApiBase()}/ai/documents`, { credentials: 'include' });
      data = await res.json().catch(() => ({}));
    } catch (_) {
      return;
    }
    if (!data?.ok || !Array.isArray(data.documents)) return;

    let hasChanged = false;
    const localById = new Map((knowledgeLibrary.documents || []).map((d) => [d.id, d]));
    const serverIds = new Set(data.documents.map((d) => d.id));

    // Stocke le fichier original recu du serveur dans IndexedDB (jamais dans
    // knowledgeLibrary/localStorage - trop volumineux, voir
    // maxStoredMediaDataUrlLength) et renvoie true si un original a bien ete
    // enregistre pour ce document sur CET appareil.
    async function hydrateOriginalFileFromServer(doc, originalDataUrl) {
      if (!originalDataUrl) return false;
      const blob = dataUrlToBlob(originalDataUrl);
      if (!blob) return false;
      const file = new File([blob], doc.name || 'document', { type: blob.type || doc.mimeType || 'application/octet-stream' });
      return putKnowledgeOriginalFile(doc.id, file);
    }

    for (const serverDoc of data.documents) {
      // Supprimé ici, mais le serveur ne l'a pas encore confirmé : ne pas le faire revenir.
      if (pendingDeletedDocumentIds.includes(serverDoc.id)) continue;
      const local = localById.get(serverDoc.id);
      const originalDataUrl = serverDoc.originalDataUrl || '';
      delete serverDoc.originalDataUrl;
      if (!local) {
        // ragIndex n'est pas transmis (deterministe) : reconstruit ici depuis
        // les chunks recus, comme le fait createStoredKnowledgeDocument().
        serverDoc.ragIndex = buildKnowledgeRagIndex(serverDoc.chunks || [], serverDoc);
        serverDoc.previewDataUrl = '';
        serverDoc.downloadDataUrl = '';
        serverDoc.hasOriginalFile = await hydrateOriginalFileFromServer(serverDoc, originalDataUrl);
        knowledgeLibrary.documents.push(serverDoc);
        localById.set(serverDoc.id, serverDoc);
        hasChanged = true;
        continue;
      }
      if (serverDoc.updatedAt > local.updatedAt) {
        // Preserve les champs locaux non transmis par le serveur (apercu/
        // telechargement/fichier original) plutot que de les effacer.
        const { previewDataUrl, downloadDataUrl, hasOriginalFile, ragIndex } = local;
        Object.assign(local, serverDoc, { previewDataUrl, downloadDataUrl, hasOriginalFile });
        local.ragIndex = buildKnowledgeRagIndex(local.chunks || [], local);
        hasChanged = true;
      }
      // Meme si le texte local est deja a jour (branche ci-dessus non prise),
      // cet appareil peut ne pas avoir l'original alors qu'un autre vient de
      // l'envoyer au serveur : le recuperer ici comble ce manque.
      if (!local.hasOriginalFile && originalDataUrl) {
        local.hasOriginalFile = await hydrateOriginalFileFromServer(local, originalDataUrl);
        if (local.hasOriginalFile) hasChanged = true;
      }
    }

    // Propage les suppressions faites sur un autre appareil (voir le
    // commentaire equivalent dans pullConversationsFromServer).
    const beforeCount = knowledgeLibrary.documents.length;
    knowledgeLibrary.documents = (knowledgeLibrary.documents || []).filter((d) => (
      serverIds.has(d.id) || !knownSyncedDocumentIds.has(d.id)
    ));
    if (knowledgeLibrary.documents.length !== beforeCount) hasChanged = true;

    knownSyncedDocumentIds = serverIds;
    saveKnownSyncedDocumentIds();

    knowledgeLibrary.documents = knowledgeLibrary.documents.slice(0, maxKnowledgeDocuments);
    if (hasChanged) {
      saveKnowledgeLibrary();
    }
  }

  async function syncAllNow() {
    if (!canSyncWithServer()) return;
    await pullConversationsFromServer();
    await pullProjectsFromServer();
    await pullDocumentsFromServer();
    await pushConversationsToServer();
    await pushProjectsToServer();
    await pushDocumentsToServer();
  }

  function getActiveSession() {
    return sessionsState.sessions.find((s) => s.id === sessionsState.activeSessionId) || null;
  }

  function titleFromHistory(history) {
    const firstUser = history.find((h) => h.role === 'user');
    if (!firstUser?.content) return i18n.sessionDefault;
    const compact = firstUser.content
      .replace(/\s+/g, ' ')
      .replace(/^(bonjour|hello|salut|coucou|ok|parfait|merci)[,!\s]*/i, '')
      .trim();
    const fallback = compact || firstUser.content.replace(/\s+/g, ' ').trim();
    return fallback.length > 54 ? `${fallback.slice(0, 54).trim()}...` : fallback;
  }

  function ensureSessionState() {
    const loaded = loadSessionsState();
    if (loaded?.sessions?.length) {
      sessionsState = loaded;
    } else {
      const first = makeDefaultSession();
      sessionsState = { activeSessionId: first.id, sessions: [first] };
      saveSessionsState();
    }
    if (!sessionsState.sessions.some((s) => s.id === sessionsState.activeSessionId)) {
      sessionsState.activeSessionId = sessionsState.sessions[0]?.id || makeDefaultSession().id;
    }
  }

  // Enveloppe un item de liste (conversation ou projet) dans une ligne
  // "swipe-to-reveal" pour les ecrans tactiles : un glissement horizontal
  // revele un bouton "..." qui ouvre le meme menu contextuel que le clic
  // droit sur ordinateur (voir enableSwipeActions plus bas, brancne sur
  // sessionList/projectList). Sans effet sur souris/trackpad (item.onclick
  // continue de fonctionner normalement, seul un vrai glissement tactile
  // ouvre le volet d'actions).
  // Gestion tactile du glissement horizontal (touch* uniquement, jamais
  // declenchee par souris/trackpad). Suit le doigt en direct pendant le
  // geste, puis "s'accroche" ouvert/ferme au relachement selon un seuil.
  // Un seul volet ouvert a la fois dans la liste. Voir wrapWithSwipeRow()
  // pour la structure DOM attendue (.ai-assistant-swipe-row > actions + item).
  function enableSwipeActions(listEl) {
    if (!listEl) return;
    const REVEAL = 52;
    const OPEN_THRESHOLD = REVEAL * 0.4;
    let currentRow = null;
    let startX = 0;
    let startY = 0;
    let dragging = false;
    let horizontalLock = false;
    let lastTranslate = 0;

    function getTrack(row) {
      return row?.querySelector('.ai-assistant-swipe-track') || null;
    }

    function closeAllExcept(except) {
      listEl.querySelectorAll('.ai-assistant-swipe-row.is-swiped-open').forEach((row) => {
        if (row !== except) row.classList.remove('is-swiped-open');
      });
    }

    listEl.addEventListener('touchstart', (event) => {
      if (event.target?.closest?.('.ai-assistant-swipe-action')) { currentRow = null; return; }
      const row = event.target?.closest?.('.ai-assistant-swipe-row');
      if (!row) { currentRow = null; return; }
      currentRow = row;
      const touch = event.touches[0];
      startX = touch.clientX;
      startY = touch.clientY;
      dragging = false;
      horizontalLock = false;
      lastTranslate = row.classList.contains('is-swiped-open') ? -REVEAL : 0;
    }, { passive: true });

    listEl.addEventListener('touchmove', (event) => {
      if (!currentRow) return;
      const touch = event.touches[0];
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;
      if (!horizontalLock) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        horizontalLock = Math.abs(dx) > Math.abs(dy);
        if (!horizontalLock) { currentRow = null; return; }
      }
      dragging = true;
      event.preventDefault();
      const base = currentRow.classList.contains('is-swiped-open') ? -REVEAL : 0;
      const translate = Math.min(0, Math.max(-REVEAL, base + dx));
      const track = getTrack(currentRow);
      if (track) track.style.transform = `translateX(${translate}px)`;
      lastTranslate = translate;
    }, { passive: false });

    listEl.addEventListener('touchend', () => {
      if (!currentRow) return;
      const track = getTrack(currentRow);
      if (track) track.style.transform = '';
      if (dragging) {
        closeAllExcept(currentRow);
        currentRow.classList.toggle('is-swiped-open', lastTranslate <= -OPEN_THRESHOLD);
      }
      currentRow = null;
      dragging = false;
      horizontalLock = false;
    });

    listEl.addEventListener('touchcancel', () => {
      const track = getTrack(currentRow);
      if (track) track.style.transform = '';
      currentRow = null;
      dragging = false;
      horizontalLock = false;
    });
  }

  function wrapWithSwipeRow(itemEl, moreLabel) {
    const row = document.createElement('div');
    row.className = 'ai-assistant-swipe-row';
    const track = document.createElement('div');
    track.className = 'ai-assistant-swipe-track';
    const actions = document.createElement('div');
    actions.className = 'ai-assistant-swipe-actions';
    const moreButton = document.createElement('button');
    moreButton.type = 'button';
    moreButton.className = 'ai-assistant-swipe-action ai-assistant-swipe-action-more';
    moreButton.textContent = '⋯';
    moreButton.setAttribute('aria-label', moreLabel || i18n.moreOptions);
    moreButton.title = moreLabel || i18n.moreOptions;
    actions.appendChild(moreButton);
    track.append(itemEl, actions);
    row.appendChild(track);
    return row;
  }

  function renderSessionOptions() {
    if (sessionSelect) sessionSelect.innerHTML = '';
    if (sessionList) sessionList.innerHTML = '';
    const sorted = [...sessionsState.sessions].sort((a, b) => b.updatedAt - a.updatedAt);
    // "Discussions récentes" ne montre que les discussions independantes (hors
    // projet) ; les conversations d'un projet vivent dans la page du projet.
    const standalone = sorted.filter((session) => !getSessionProjectId(session));
    if (recentCount) recentCount.textContent = `(${standalone.length})`;
    const searchTerm = sessionSearchInput?.value?.trim().toLowerCase() || '';
    const filtered = standalone.filter((session) => {
      if (!searchTerm) return true;
      const title = getSessionDisplayTitle(session).toLowerCase();
      const summary = normalizeSessionSummary(session.summary).toLowerCase();
      return title.includes(searchTerm) || summary.includes(searchTerm);
    });
    for (const session of sorted) {
      if (sessionSelect) {
        const option = document.createElement('option');
        option.value = session.id;
        option.textContent = getSessionDisplayTitle(session);
        sessionSelect.appendChild(option);
      }
    }
    if (sessionSelect && sessionsState.activeSessionId) sessionSelect.value = sessionsState.activeSessionId;
    if (!sessionList) return;
    if (!filtered.length) {
      const empty = document.createElement('p');
      empty.className = 'ai-assistant-session-empty';
      empty.textContent = i18n.noMatchingDiscussions;
      sessionList.appendChild(empty);
      return;
    }
    for (const session of filtered) {
      const button = document.createElement('button');
      const title = getSessionDisplayTitle(session);
      button.type = 'button';
      button.className = 'ai-assistant-session-item';
      button.dataset.sessionId = session.id;
      button.setAttribute('role', 'option');
      button.setAttribute('aria-selected', String(session.id === sessionsState.activeSessionId));
      button.title = title;
      if (session.id === sessionsState.activeSessionId) button.classList.add('is-active');

      const titleNode = document.createElement('span');
      titleNode.className = 'ai-assistant-session-item-title';
      titleNode.textContent = title;
      button.appendChild(titleNode);

      const metaNode = document.createElement('span');
      metaNode.className = 'ai-assistant-session-item-meta';
      const messageCount = normalizeHistory(session.history).length;
      const date = new Date(session.updatedAt || Date.now());
      const dateLabel = Number.isNaN(date.getTime())
        ? ''
        : date.toLocaleDateString(currentLanguage === 'en' ? 'en-US' : 'fr-FR', { month: 'short', day: 'numeric' });
      metaNode.textContent = [dateLabel, messageCount ? `${messageCount} msg` : ''].filter(Boolean).join(' · ');
      button.appendChild(metaNode);

      sessionList.appendChild(wrapWithSwipeRow(button, i18n.moreOptions));
    }
    renderProjectList();
    applySidebarSectionState();
  }

  // Le contexte RAG/memoire suit la CONVERSATION active (session.projectId),
  // pas forcement projectsState.activeProjectId (qui ne sert qu'a la
  // navigation "quel projet est ouvert dans le rail"). Voir le meme
  // raisonnement documente plus loin, au moment de la resolution RAG d'un
  // message envoye.
  function getConversationProject() {
    return getProjectById(getActiveSession()?.projectId) || null;
  }

  function renderProjectList() {
    if (!projectList) return;
    projectList.innerHTML = '';
    const projects = projectsState.projects || [];
    const conversationProject = getConversationProject();
    if (projectCount) projectCount.textContent = `(${projects.length})`;
    if (!projects.length) {
      const empty = document.createElement('div');
      empty.className = 'ai-assistant-sidebar-empty-state';
      const text = document.createElement('p');
      text.textContent = i18n.noProjectsYet;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ai-assistant-sidebar-empty-action';
      button.textContent = i18n.createProject;
      button.addEventListener('click', createProjectFromPrompt);
      empty.append(text, button);
      projectList.appendChild(empty);
      applySidebarSectionState();
      return;
    }
    projects.forEach((project) => {
      const stats = getProjectStats(project.id);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ai-assistant-project-item';
      button.dataset.projectId = project.id;
      button.classList.toggle('is-active', project.id === projectsState.activeProjectId && panel?.classList.contains('is-project-view'));
      // Mise en evidence lumineuse (bordure verte) : ce projet fournit le
      // contexte RAG/memoire de la conversation actuellement affichee, quel
      // que soit l'onglet ouvert (chat ou page projet). Remplace l'ancienne
      // bande de statut "Projet actif : X - RAG ... - N sources".
      button.classList.toggle('is-context-active', Boolean(conversationProject) && conversationProject.id === project.id);
      button.style.setProperty('--project-color', project.color);
      button.title = conversationProject && conversationProject.id === project.id
        ? `${project.name} (${currentLanguage === 'en' ? 'active context for this conversation' : 'contexte actif de cette conversation'})`
        : project.name;

      const icon = document.createElement('span');
      icon.className = 'ai-assistant-project-item-icon';
      renderProjectIcon(project, icon);

      const body = document.createElement('span');
      body.className = 'ai-assistant-project-item-body';
      const name = document.createElement('strong');
      name.textContent = project.name;
      const meta = document.createElement('span');
      meta.textContent = `${stats.conversations} conversation${stats.conversations > 1 ? 's' : ''} • ${stats.documents} source${stats.documents > 1 ? 's' : ''}`;
      body.append(name, meta);
      button.append(icon, body);
      projectList.appendChild(wrapWithSwipeRow(button, i18n.moreOptions));
    });
    applySidebarSectionState();
  }

  function renderProjectWorkspace() {
    const project = getActiveProject();
    if (!projectContent) return;
    const en = currentLanguage === 'en';
    if (!project) {
    if (projectIcon) {
      projectIcon.style.setProperty('--project-color', '#79e6ff');
      projectIcon.textContent = '+';
      }
      if (projectTitle) projectTitle.textContent = en ? 'No project' : 'Aucun projet';
      if (projectDescription) projectDescription.textContent = en ? 'Create a project to organize conversations, documents and memory.' : 'Créez un projet pour organiser conversations, documents et mémoire.';
      projectContent.innerHTML = '';
      const empty = document.createElement('div');
      empty.className = 'ai-assistant-project-empty-panel';
      const text = document.createElement('p');
      text.textContent = i18n.noProjectsYet;
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = i18n.createProject;
      button.addEventListener('click', createProjectFromPrompt);
      empty.append(text, button);
      projectContent.appendChild(empty);
      renderProjectList();
      return;
    }
    const stats = getProjectStats(project.id);
    if (projectIcon) {
      renderProjectIcon(project, projectIcon);
    }
    if (projectTitle) projectTitle.textContent = project.name;
    if (projectDescription) projectDescription.textContent = project.description || (en ? 'Digital Blue Skye AI project.' : 'Projet Digital Blue Skye AI.');
    if (projectTabs) {
      projectTabs.querySelectorAll('button').forEach((button) => {
        button.classList.toggle('is-active', button.dataset.projectTab === activeProjectTab);
      });
    }
    projectContent.innerHTML = '';
    if (activeProjectTab === 'documents') activeProjectTab = 'sources';
    if (activeProjectTab === 'conversations') renderProjectConversations(project, projectContent);
    else if (activeProjectTab === 'missions' && window.DBSMissions) window.DBSMissions.renderTab(projectContent, getProjectMissions(project.id));
    else if (activeProjectTab === 'tasks' && window.DBSMissions) {
      window.DBSMissions.renderTasks(projectContent, project.tasks || [], (tasks) => saveProjectTasks(project.id, tasks));
      renderTaskExport(project, projectContent);
    }
    else if (activeProjectTab === 'sources') renderProjectSources(project, projectContent);
    else if (activeProjectTab === 'memory') renderProjectMemory(project, projectContent);
    else if (activeProjectTab === 'rag') renderProjectRag(project, projectContent);
    else if (activeProjectTab === 'stats') renderProjectStatsDetail(project, stats, projectContent);
    else renderProjectSettings(project, projectContent);
    renderProjectList();
  }

  function renderTaskExport(project, container) {
    const tasks = project.tasks || [];
    if (!tasks.length) return;
    const en = currentLanguage === 'en';
    const heading = `${en ? 'Tasks' : 'Tâches'} : ${project.name}`;
    const list = (title, done) => {
      const lines = tasks.filter((task) => task.done === done)
        .map((task) => `- **${task.title}**${task.detail ? ` : ${task.detail}` : ''}`);
      return lines.length ? `## ${title}\n\n${lines.join('\n')}` : '';
    };
    const count = tasks.filter((task) => task.done).length;
    const text = window.DBSMissions.superscript([
      `${new Date().toLocaleDateString(en ? 'en-US' : 'fr-FR', { dateStyle: 'long' })} · ${count} ${en ? 'of' : 'sur'} ${tasks.length} ${en ? 'done' : 'faites'}`,
      list(en ? 'To do' : 'À faire', false),
      list(en ? 'Done' : 'Faites', true)
    ].filter(Boolean).join('\n\n'));
    const baseName = slugifyDocumentTitle(heading);
    const row = document.createElement('div');
    row.className = 'ai-assistant-export-actions sky-task-export';
    row.setAttribute('aria-label', i18n.exportDocument);
    [
      ['MD', mdExportIconUrl, i18n.downloadMd, () => downloadBlob(new Blob([`# ${heading}\n\n${text}`], { type: 'text/markdown;charset=utf-8' }), `${baseName}.md`)],
      ['HTML', htmlExportIconUrl, i18n.downloadHtml, async () => {
        const { html, alreadyClean } = buildExportHtmlBody({ _assistantRawText: text });
        downloadBlob(new Blob([buildExportHtml(html, baseName, { alreadyClean, signature: await loadSignatureAssets(), heading })], { type: 'text/html;charset=utf-8' }), `${baseName}.html`);
      }],
      ['PDF', pdfExportIconUrl, i18n.downloadPdf, () => downloadPdfDocument(text, baseName, null, heading)],
      ['DOCX', docxExportIconUrl, i18n.downloadDocx, async () => downloadBlob(buildDocxBlob(text, null, await renderSignatureImage(), heading), `${baseName}.docx`)]
    ].forEach(([format, icon, title, action]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ai-assistant-export-btn';
      button.dataset.format = format;
      button.innerHTML = `<img src="${icon}" alt="" aria-hidden="true"><span>${format}</span>`;
      button.title = title;
      button.setAttribute('aria-label', title);
      button.addEventListener('click', async () => {
        lastDownload = null;
        await action();
        reportChatExport(format, false, { projectId: project.id });
      });
      row.appendChild(button);
    });
    container.appendChild(row);
  }

  function appendEmptyProjectState(container, text) {
    const empty = document.createElement('p');
    empty.className = 'ai-assistant-project-empty';
    empty.textContent = text;
    container.appendChild(empty);
  }

  function saveProjectTasks(projectId, tasks) {
    const project = getProjectById(projectId);
    if (!project) return;
    project.tasks = normalizeTasks(tasks);
    project.updatedAt = Date.now();
    saveProjectsState();
    renderProjectWorkspace();
  }

  // Relie une réponse à sa mission : export du plan et passage de ses actions en tâches du projet.
  function attachAgentRun(bubble, run, answer) {
    if (!bubble || !run) return;
    Object.assign(bubble, { _agentRun: run, _agentAnswer: answer });
    showBubbleModel(bubble, run.model, run.at);
    if (run.mails?.length && window.DBSMissions) {
      if (bubble._sourcesPayload) bubble._sourcesPayload.mails = run.mails;
      // Les repères [M3] deviennent des cartes à l'écran, et un expéditeur et un objet dans les exports.
      bubble._agentAnswer = window.DBSMissions.nameMails(answer, run.mails);
      bubble._assistantRawText = window.DBSMissions.nameMails(bubble._assistantRawText, run.mails);
      window.DBSMissions.decorateMails(bubble, run.mails, (question) => {
        input.value = question;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        resizeAssistantComposer();
        input.focus();
      });
    }
    const projectId = getActiveSession()?.projectId;
    const inProject = Boolean(getProjectById(projectId));
    const finished = ['done', 'truncated'].includes(run.status);
    const prepared = run.produced?.tasks || [];
    const tasks = !finished || !inProject ? [] : prepared.length ? prepared : window.DBSMissions?.extractTasks(answer) || [];
    const files = finished ? run.produced?.files || [] : [];
    const en = currentLanguage === 'en';
    const addButton = (label, action) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'sky-add-tasks';
      button.textContent = label;
      button.addEventListener('click', () => action(button));
      getOrCreateBubbleActionsRow(bubble).querySelector('.ai-assistant-bubble-actions-left').appendChild(button);
    };

    if (tasks.length) addButton(en ? `Add to tasks (${tasks.length})` : `Ajouter aux tâches (${tasks.length})`, () => {
      const current = getProjectById(projectId)?.tasks || [];
      const known = new Set(current.map((task) => task.title.toLowerCase()));
      saveProjectTasks(projectId, [...current, ...tasks.filter((task) => !known.has(task.title.toLowerCase()))]);
      activeProjectTab = 'tasks';
      projectsState.activeProjectId = projectId;
      setWorkspaceView('project');
      renderProjectWorkspace();
    });

    files.forEach((file) => {
      addButton(`${en ? 'Download' : 'Télécharger'} ${file.name}`, () => {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([file.content], { type: 'text/plain;charset=utf-8' }));
        link.download = file.name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      });
      if (inProject) addButton(`${en ? 'Keep in project' : 'Garder dans le projet'} : ${file.name}`, async (button) => {
        button.disabled = true;
        // Un nom déjà pris remplacerait le document de la personne : le fichier est numéroté.
        const taken = new Set((knowledgeLibrary.documents || []).map((doc) => doc.name));
        const [, base, extension] = file.name.match(/^(.*?)(\.[a-z]+)?$/i);
        let name = file.name;
        for (let index = 2; taken.has(name); index += 1) name = `${base} (${index})${extension || ''}`;
        await importFilesToKnowledgeLibrary([new File([file.content], name, { type: 'text/plain' })], projectId);
        button.textContent = `${en ? 'Kept' : 'Gardé'} : ${name}`;
      });
    });
  }

  function getProjectMissions(projectId) {
    return (sessionsState.sessions || [])
      .filter((session) => getSessionProjectId(session) === projectId)
      .flatMap((session) => normalizeHistory(session.history)
        .filter((entry) => entry.agentRun)
        .map((entry) => ({ run: entry.agentRun, sessionId: session.id })))
      .sort((a, b) => b.run.at - a.run.at);
  }

  function renderProjectConversations(project, container) {
    const newButton = document.createElement('button');
    newButton.type = 'button';
    newButton.className = 'ai-assistant-project-new-conversation';
    newButton.innerHTML = `<img src="${createNewIconUrl}" alt="" aria-hidden="true"><span>${currentLanguage === 'en' ? 'New conversation' : 'Nouvelle conversation'}</span>`;
    newButton.addEventListener('click', () => createProjectConversation(project.id));
    container.appendChild(newButton);

    const sessions = (sessionsState.sessions || [])
      .filter((session) => getSessionProjectId(session) === project.id)
      .sort((a, b) => b.updatedAt - a.updatedAt);
    if (!sessions.length) { appendEmptyProjectState(container, currentLanguage === 'en' ? 'No conversation linked to this project yet.' : 'Aucune conversation rattachée à ce projet.'); return; }
    const list = document.createElement('div');
    list.className = 'ai-assistant-project-list';
    sessions.forEach((session) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ai-assistant-project-row';
      button.dataset.sessionId = session.id;
      button.innerHTML = `<strong>${escapeHtml(getSessionDisplayTitle(session))}</strong><span>${normalizeHistory(session.history).length} messages · ${escapeHtml(formatProjectDate(session.updatedAt))}</span>`;
      list.appendChild(button);
    });
    container.appendChild(list);
  }

  function formatProjectDateTime(value) {
    const date = new Date(Number(value) || Date.now());
    if (Number.isNaN(date.getTime())) return '';
    const en = currentLanguage === 'en';
    const datePart = date.toLocaleDateString(en ? 'en-US' : 'fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
    const timePart = date.toLocaleTimeString(en ? 'en-US' : 'fr-FR', { hour: '2-digit', minute: '2-digit' });
    return en ? `${datePart} at ${timePart}` : `${datePart} à ${timePart}`;
  }

  // Classe une source par anciennete (Aujourd'hui / Cette semaine / Plus
  // ancien), pour donner une lecture rapide de ce qui vient d'etre ajoute
  // dans un projet qui accumule des sources au fil du temps.
  function classifyProjectSourceRecency(importedAt) {
    const now = Date.now();
    const age = now - (Number(importedAt) || 0);
    const DAY = 24 * 60 * 60 * 1000;
    if (age < DAY) return currentLanguage === 'en' ? 'Today' : "Aujourd'hui";
    if (age < 7 * DAY) return currentLanguage === 'en' ? 'This week' : 'Cette semaine';
    return currentLanguage === 'en' ? 'Older' : 'Plus ancien';
  }

  function renderProjectSources(project, container) {
    const en = currentLanguage === 'en';
    const actions = document.createElement('div');
    actions.className = 'ai-assistant-project-source-actions';
    [
      [en ? 'Add a source' : 'Ajouter une source', () => importDocumentToProject(project.id)],
      [en ? 'Link from library' : 'Lier depuis la bibliothèque', () => linkLibraryDocumentToProject(project.id)]
    ].forEach(([label, handler]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', handler);
      actions.appendChild(button);
    });
    const toolbar = document.createElement('div');
    toolbar.className = 'ai-assistant-project-source-toolbar';
    toolbar.appendChild(actions);
    container.appendChild(toolbar);

    const docs = getProjectDocuments(project.id).sort((a, b) => b.importedAt - a.importedAt);
    if (!docs.length) {
      appendEmptyProjectState(container, en
        ? 'No source attached to this project yet. Documents remain available in the global Library.'
        : 'Aucune source attachée à ce projet. Les documents restent disponibles dans la Bibliothèque globale.');
      return;
    }

    // Même choix Grille / Liste que dans la bibliothèque.
    const layoutToggle = document.createElement('div');
    layoutToggle.className = 'ai-assistant-library-layout-toggle';
    layoutToggle.setAttribute('role', 'group');
    layoutToggle.setAttribute('aria-label', en ? 'Source layout' : 'Affichage des sources');
    [['grid', i18n.libraryLayoutGrid], ['list', i18n.libraryLayoutList]].forEach(([mode, label]) => {
      const button = document.createElement('button');
      const active = libraryLayoutMode === mode;
      button.type = 'button';
      button.textContent = label;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
      button.addEventListener('click', () => {
        setKnowledgeLibraryLayout(mode);
        renderProjectWorkspace();
      });
      layoutToggle.appendChild(button);
    });
    toolbar.appendChild(layoutToggle);

    // Classement par anciennete (Aujourd'hui / Cette semaine / Plus ancien),
    // chaque groupe conservant le tri du plus recent au plus ancien.
    const groups = new Map();
    docs.forEach((doc) => {
      const key = classifyProjectSourceRecency(doc.importedAt);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(doc);
    });

    groups.forEach((groupDocs, groupLabel) => {
      const heading = document.createElement('h4');
      heading.className = 'ai-assistant-project-source-group-heading';
      heading.textContent = groupLabel;
      container.appendChild(heading);

      const list = document.createElement('div');
      list.className = `ai-assistant-project-list ${libraryLayoutMode === 'list' ? 'is-list' : 'is-grid'}`;
      groupDocs.forEach((doc) => {
        const row = document.createElement('div');
        row.className = 'ai-assistant-project-row ai-assistant-project-source-row';
        const thumb = document.createElement('button');
        thumb.type = 'button';
        thumb.className = `ai-assistant-media-card-thumb ai-assistant-media-card-thumb-${doc.kind || 'document'}`;
        thumb.setAttribute('aria-label', `${en ? 'Preview' : 'Aperçu'} : ${doc.name}`);
        renderLibraryDocumentThumb(doc, thumb);
        thumb.addEventListener('click', () => openKnowledgeDocumentPreview(doc));
        const body = document.createElement('div');
        body.className = 'ai-assistant-project-source-body';
        const title = document.createElement('strong');
        title.className = 'ai-assistant-project-source-name';
        title.textContent = doc.name;
        const meta = document.createElement('span');
        meta.textContent = [doc.type, fileSizeLabel(doc.size)].filter(Boolean).join(' · ');
        const added = document.createElement('span');
        added.textContent = getLibraryDocumentAddedLabel(doc);
        body.append(title, meta, added);
        if (isDocumentUnreadable(doc)) body.appendChild(createUnreadableWarning());
        row.append(thumb, body);
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'ai-assistant-project-row-action';
        remove.textContent = en ? 'Remove from project' : 'Retirer du projet';
        remove.addEventListener('click', () => removeDocumentFromProject(doc.id, project.id));
        row.appendChild(remove);
        list.appendChild(row);
      });
      container.appendChild(list);
    });
  }

  function renderProjectMemory(project, container) {
    const textarea = document.createElement('textarea');
    textarea.className = 'ai-assistant-project-memory';
    textarea.value = project.memory || '';
    textarea.placeholder = currentLanguage === 'en'
      ? 'Long context for this project: goals, preferences, constraints.'
      : 'Contexte long du projet : objectifs, préférences, contraintes.';
    textarea.rows = 7;
    textarea.addEventListener('change', () => {
      project.memory = textarea.value.slice(0, 10000);
      project.updatedAt = Date.now();
      saveProjectsState();
      renderProjectWorkspace();
    });
    const title = document.createElement('h3');
    title.className = 'ai-project-memories-title';
    title.textContent = currentLanguage === 'en' ? 'Project notes' : 'Notes du projet';
    textarea.setAttribute('aria-label', title.textContent);
    container.append(title, textarea);
    window.DBSMemory?.renderProject(container, project.id);
  }

  function renderProjectRag(project, container) {
    const en = currentLanguage === 'en';
    const stats = getProjectStats(project.id);
    const sources = getProjectDocuments(project.id);
    const ragActive = project.ragEnabled !== false;

    const description = document.createElement('p');
    description.className = 'ai-assistant-rag-description';
    description.textContent = en
      ? 'RAG (Retrieval-Augmented Generation) lets the assistant automatically search the relevant passages in this project\'s sources before answering, for more precise, sourced answers rather than relying solely on its general knowledge.'
      : 'Le RAG (Retrieval-Augmented Generation) permet à l\'assistant de rechercher automatiquement les passages pertinents dans les sources de ce projet avant de répondre, pour des réponses plus précises et sourcées plutôt que fondées uniquement sur ses connaissances générales.';
    container.appendChild(description);

    const toggleRow = document.createElement('div');
    toggleRow.className = 'ai-assistant-project-rag-toggle';
    toggleRow.innerHTML = `
      <label class="ai-assistant-project-check ai-assistant-rag-switch">
        <input type="checkbox" data-rag-field="ragEnabled" ${ragActive ? 'checked' : ''}>
        <span>${en ? 'Enable RAG for this project' : 'Activer le RAG pour ce projet'}</span>
      </label>
      <span class="ai-assistant-rag-badge ${ragActive ? 'is-on' : 'is-off'}">${ragActive ? (en ? 'Active' : 'Actif') : (en ? 'Inactive' : 'Inactif')}</span>`;
    toggleRow.querySelector('[data-rag-field="ragEnabled"]').addEventListener('change', (event) => {
      project.ragEnabled = Boolean(event.target.checked);
      project.updatedAt = Date.now();
      saveProjectsState();
      renderProjectWorkspace();
    });
    container.appendChild(toggleRow);

    const block = document.createElement('div');
    block.className = 'ai-assistant-project-rag';
    block.innerHTML = `
      <div><span>${en ? 'Sources used' : 'Sources utilisées'}</span><strong>${sources.length} document${sources.length > 1 ? 's' : ''}</strong></div>
      <div><span>${en ? 'Global library included' : 'Bibliothèque globale incluse'}</span><strong>${project.ragUseGlobalLibrary ? (en ? 'Yes' : 'Oui') : (en ? 'No' : 'Non')}</strong></div>`;
    container.appendChild(block);

    const list = document.createElement('div');
    list.className = 'ai-assistant-rag-doc-list';
    if (!sources.length) {
      const empty = document.createElement('p');
      empty.className = 'ai-assistant-project-empty';
      empty.textContent = en ? 'No source indexed for this project.' : 'Aucune source indexée pour ce projet.';
      list.appendChild(empty);
    } else {
      sources.forEach((doc) => {
        const row = document.createElement('div');
        row.className = 'ai-assistant-rag-doc-row';
        row.innerHTML = `
          <span class="ai-assistant-rag-doc-name"></span>
          <button type="button" class="ai-assistant-rag-doc-reindex">${en ? 'Re-index' : 'Ré-indexer'}</button>`;
        row.querySelector('.ai-assistant-rag-doc-name').textContent = doc.name;
        row.querySelector('.ai-assistant-rag-doc-reindex').addEventListener('click', async (event) => {
          const button = event.currentTarget;
          button.disabled = true;
          button.textContent = en ? 'Re-indexing…' : 'Ré-indexation…';
          await indexDocumentRemotely(doc);
          button.textContent = en ? 'Re-indexed ✓' : 'Ré-indexé ✓';
          setTimeout(() => { button.disabled = false; button.textContent = en ? 'Re-index' : 'Ré-indexer'; }, 2000);
        });
        list.appendChild(row);
      });
    }
    container.appendChild(list);

    const footer = document.createElement('div');
    footer.className = 'ai-assistant-rag-footer';
    footer.innerHTML = `
      <button type="button" class="ai-assistant-rag-configure-btn">${en ? 'Configure RAG →' : 'Configurer le RAG →'}</button>`;
    footer.querySelector('.ai-assistant-rag-configure-btn').addEventListener('click', () => {
      activeProjectTab = 'settings';
      saveProjectsState();
      renderProjectWorkspace();
    });
    container.appendChild(footer);
  }

  function renderProjectStatsDetail(project, stats, container) {
    const en = currentLanguage === 'en';
    const hero = document.createElement('div');
    hero.className = 'ai-assistant-stats-hero';
    hero.innerHTML = `
      <span class="ai-assistant-stats-hero-icon" aria-hidden="true">💬</span>
      <div>
        <span class="ai-assistant-stats-hero-value">${stats.conversations}</span>
        <span class="ai-assistant-stats-hero-label">conversation${stats.conversations > 1 ? 's' : ''}</span>
      </div>`;
    container.appendChild(hero);

    const block = document.createElement('div');
    block.className = 'ai-assistant-project-rag';
    block.innerHTML = `
      <div><span>📄 ${en ? 'Sources' : 'Sources'}</span><strong>${stats.documents}</strong></div>
      <div><span>💾 ${en ? 'Indexed size' : 'Taille indexée'}</span><strong>${fileSizeFromChars(stats.indexedSize)}</strong></div>
      <div><span>🕓 ${en ? 'Last activity' : 'Dernière activité'}</span><strong>${stats.lastActivity ? formatProjectDate(stats.lastActivity) : '-'}</strong></div>`;
    container.appendChild(block);

    const docs = getProjectDocuments(project.id);
    if (docs.length) {
      const byType = new Map();
      docs.forEach((doc) => {
        const label = String(doc.type || doc.kind || (en ? 'Other' : 'Autre')).toUpperCase();
        byType.set(label, (byType.get(label) || 0) + 1);
      });
      const breakdown = document.createElement('div');
      breakdown.className = 'ai-assistant-stats-breakdown';
      const title = document.createElement('span');
      title.className = 'ai-assistant-stats-breakdown-title';
      title.textContent = en ? 'Sources breakdown' : 'Répartition des sources';
      breakdown.appendChild(title);
      const pills = document.createElement('div');
      pills.className = 'ai-assistant-stats-breakdown-pills';
      Array.from(byType.entries()).forEach(([label, count]) => {
        const pill = document.createElement('span');
        pill.className = 'ai-assistant-stats-pill';
        pill.textContent = `${label} · ${count}`;
        pills.appendChild(pill);
      });
      breakdown.appendChild(pills);
      container.appendChild(breakdown);
    }

    const exportBtn = document.createElement('button');
    exportBtn.type = 'button';
    exportBtn.className = 'ai-assistant-stats-export-btn';
    exportBtn.textContent = en ? 'Export statistics' : 'Exporter les statistiques';
    exportBtn.addEventListener('click', () => downloadProjectStatsJson(project.id));
    container.appendChild(exportBtn);
  }

  function downloadProjectStatsJson(projectId) {
    const project = getProjectById(projectId);
    if (!project) return;
    const stats = getProjectStats(projectId);
    const docs = getProjectDocuments(projectId);
    const payload = {
      exportedAt: new Date().toISOString(),
      project: { id: project.id, name: project.name },
      stats: { ...stats, indexedSizeLabel: fileSizeFromChars(stats.indexedSize) },
      documentsByType: docs.reduce((acc, doc) => {
        const label = String(doc.type || doc.kind || 'Autre').toUpperCase();
        acc[label] = (acc[label] || 0) + 1;
        return acc;
      }, {})
    };
    downloadTextFile(
      `digital-blue-skye-project-stats-${getProjectExportDateStamp()}.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
  }


  function showConfirmDialog({ danger = true, ...options }) {
    return window.DBSDialog ? window.DBSDialog.confirm({ danger, ...options }) : Promise.resolve(false);
  }

  function showProjectSettingsFeedback(container, message) {
    let banner = container.querySelector('.ai-assistant-settings-feedback');
    if (!banner) {
      banner = document.createElement('p');
      banner.className = 'ai-assistant-settings-feedback is-success';
      banner.setAttribute('role', 'status');
      banner.setAttribute('aria-live', 'polite');
      container.prepend(banner);
    }
    banner.textContent = message;
    banner.hidden = false;
    window.clearTimeout(banner._hideTimer);
    banner._hideTimer = window.setTimeout(() => { banner.hidden = true; }, 3000);
  }

  function renderProjectSettings(project, container) {
    const en = currentLanguage === 'en';
    const form = document.createElement('div');
    form.className = 'ai-assistant-project-settings';
    form.innerHTML = `
      <section class="ai-assistant-settings-section ai-assistant-identity-card">
        <div class="ai-assistant-identity-header">
          <div class="ai-assistant-identity-photo" data-photo-trigger tabindex="0" role="button" aria-label="${en ? 'Change project photo' : 'Changer la photo du projet'}">
            <span class="ai-assistant-identity-photo-content" data-photo-content></span>
            <span class="ai-assistant-identity-photo-badge" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                <circle cx="12" cy="13" r="4"></circle>
              </svg>
            </span>
          </div>
          <div class="ai-assistant-identity-title">
            <input data-field="name" class="ai-assistant-identity-name-input" value="${escapeHtml(project.name)}" placeholder="${en ? 'Project name' : 'Nom du projet'}" maxlength="120">
            <textarea data-field="description" class="ai-assistant-identity-desc-input" rows="3" placeholder="${en ? 'Add a description…' : 'Ajouter une description…'}">${escapeHtml(project.description || '')}</textarea>
            <button type="button" data-photo-action="remove" class="ai-assistant-identity-photo-remove" ${project.iconImage ? '' : 'hidden'}>${en ? 'Remove photo' : 'Retirer la photo'}</button>
          </div>
        </div>
      </section>

      <section class="ai-assistant-settings-section">
        <div class="ai-assistant-settings-head">
          <h4>${en ? 'RAG behavior' : 'Comportement RAG'}</h4>
          <p>${en ? 'How this project uses its documents to answer.' : 'Comment ce projet exploite ses documents pour répondre.'}</p>
        </div>
        <div id="project-rag-settings" class="ai-assistant-project-rag-settings" data-project-rag-settings tabindex="-1" aria-label="${en ? 'Project RAG settings' : 'Réglages RAG du projet'}">
          <label class="ai-assistant-settings-row">
            <span class="ai-assistant-settings-row-text">
              <strong>${en ? 'Enable RAG for this project' : 'Activer le RAG pour ce projet'}</strong>
              <small>${en ? 'Answers draw on the sources linked to the project.' : 'Les réponses s’appuient sur les sources liées au projet.'}</small>
            </span>
            <input data-field="ragEnabled" type="checkbox" class="ai-assistant-switch">
          </label>
          <div class="ai-assistant-settings-row">
            <span class="ai-assistant-settings-row-text">
              <strong>${en ? 'Document passages' : 'Passages documentaires'}</strong>
              <small>${en ? 'Number of extracts injected into the context.' : 'Nombre d’extraits injectés dans le contexte.'}</small>
            </span>
            <div class="ai-assistant-segmented" role="radiogroup" aria-label="${en ? 'Number of document passages used' : 'Nombre de passages documentaires utilisés'}">
              ${[3, 5, 8].map((count) => `
                <label class="ai-assistant-segmented-option">
                  <input type="radio" name="ragMaxPassages-${escapeHtml(project.id)}" data-field="ragMaxPassages" value="${count}">
                  <span>${count}</span>
                </label>`).join('')}
            </div>
          </div>
          <label class="ai-assistant-settings-row">
            <span class="ai-assistant-settings-row-text">
              <strong>${en ? 'Use the global library' : 'Utiliser la bibliothèque globale'}</strong>
              <small>${en ? 'Also search documents outside this project.' : 'Cherche aussi dans les documents hors de ce projet.'}</small>
            </span>
            <input data-field="ragUseGlobalLibrary" type="checkbox" class="ai-assistant-switch">
          </label>
          <label class="ai-assistant-settings-row">
            <span class="ai-assistant-settings-row-text">
              <strong>${en ? 'Cite sources in answers' : 'Citer les sources dans les réponses'}</strong>
              <small>${en ? 'Each answer lists the documents it relied on.' : 'Chaque réponse indique les documents utilisés.'}</small>
            </span>
            <input data-field="ragCitations" type="checkbox" class="ai-assistant-switch">
          </label>
        </div>
      </section>

      <section class="ai-assistant-settings-section ai-assistant-settings-danger">
        <div class="ai-assistant-settings-head">
          <h4>${en ? 'Sensitive zone' : 'Zone sensible'}</h4>
          <p>${en ? 'These actions cannot be undone.' : 'Ces actions sont irréversibles.'}</p>
        </div>
        <div class="ai-assistant-settings-danger-actions">
          <div class="ai-assistant-settings-row">
            <span class="ai-assistant-settings-row-text">
              <strong>${en ? 'Clear project memory' : 'Vider la mémoire du projet'}</strong>
              <small>${en ? 'Erases what the assistant remembers. Conversations are kept.' : 'Efface ce que l’assistant a retenu. Les conversations sont conservées.'}</small>
            </span>
            <button type="button" data-danger-action="clear-memory" class="ai-assistant-settings-danger-btn ai-assistant-settings-danger-btn-amber">${en ? 'Clear' : 'Vider'}</button>
          </div>
          <div class="ai-assistant-settings-row">
            <span class="ai-assistant-settings-row-text">
              <strong>${en ? 'Unlink all sources' : 'Délier toutes les sources'}</strong>
              <small>${en ? 'Detaches the documents. The files stay in the library.' : 'Détache les documents. Les fichiers restent dans la bibliothèque.'}</small>
            </span>
            <button type="button" data-danger-action="unlink-sources" class="ai-assistant-settings-danger-btn ai-assistant-settings-danger-btn-purple">${en ? 'Unlink' : 'Délier'}</button>
          </div>
          <div class="ai-assistant-settings-row">
            <span class="ai-assistant-settings-row-text">
              <strong>${en ? 'Delete project' : 'Supprimer le projet'}</strong>
              <small>${en ? 'Removes the project, its memory and its conversations.' : 'Supprime le projet, sa mémoire et ses conversations.'}</small>
            </span>
            <button type="button" data-danger-action="delete-project" class="ai-assistant-settings-danger-btn ai-assistant-settings-danger-btn-red">${en ? 'Delete' : 'Supprimer'}</button>
          </div>
        </div>
      </section>`;

    // Controle segmente (radios) et non plus un <select> : on coche l'option
    // correspondante. normalizeProject() garantit une valeur dans [3, 5, 8].
    const maxPassages = form.querySelector(`[data-field="ragMaxPassages"][value="${project.ragMaxPassages || 5}"]`);
    if (maxPassages) maxPassages.checked = true;
    const ragEnabled = form.querySelector('[data-field="ragEnabled"]');
    if (ragEnabled) ragEnabled.checked = project.ragEnabled !== false;
    const ragUseGlobalLibrary = form.querySelector('[data-field="ragUseGlobalLibrary"]');
    if (ragUseGlobalLibrary) ragUseGlobalLibrary.checked = Boolean(project.ragUseGlobalLibrary);
    const ragCitations = form.querySelector('[data-field="ragCitations"]');
    if (ragCitations) ragCitations.checked = project.ragCitations !== false;

    const updateIdentity = () => {
      const photoContent = form.querySelector('[data-photo-content]');
      const photoEl = form.querySelector('[data-photo-trigger]');
      const removeBtn = form.querySelector('[data-photo-action="remove"]');
      if (photoEl) photoEl.style.setProperty('--project-color', project.color || '#79e6ff');
      if (photoContent) {
        photoContent.innerHTML = '';
        if (project.iconImage) {
          const img = document.createElement('img');
          img.src = project.iconImage;
          img.alt = '';
          photoContent.appendChild(img);
        } else {
          photoContent.textContent = project.icon || project.name.slice(0, 1).toUpperCase();
        }
      }
      if (removeBtn) removeBtn.hidden = !project.iconImage;
    };
    updateIdentity();

    // L'avatar est le seul declencheur d'import : le bouton "Changer la photo"
    // faisait doublon avec lui. Le badge appareil-photo (toujours visible, pas
    // seulement au survol) porte l'affordance, y compris au toucher.
    const triggerPhotoUpload = async () => {
      await importProjectIconImage(project);
      updateIdentity();
    };
    form.querySelector('[data-photo-trigger]')?.addEventListener('click', triggerPhotoUpload);
    form.querySelector('[data-photo-trigger]')?.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); triggerPhotoUpload(); }
    });
    form.querySelector('[data-photo-action="remove"]')?.addEventListener('click', () => {
      project.iconImage = '';
      project.updatedAt = Date.now();
      saveProjectsState();
      updateIdentity();
      renderProjectList();
    });

    form.addEventListener('input', (event) => {
      const field = event.target?.dataset?.field;
      if (field === 'name' || field === 'description') updateIdentity();
    });

    form.addEventListener('change', (event) => {
      const field = event.target?.dataset?.field;
      if (!field) return;
      if (['ragEnabled', 'ragUseGlobalLibrary', 'ragCitations'].includes(field)) {
        project[field] = Boolean(event.target.checked);
      } else if (field === 'ragMaxPassages') {
        project[field] = [3, 5, 8].includes(Number(event.target.value)) ? Number(event.target.value) : 5;
      } else {
        project[field] = String(event.target.value || '').slice(0, field === 'description' ? 5000 : 120);
      }
      project.updatedAt = Date.now();
      saveProjectsState();
      updateIdentity();
      renderProjectList();
      showProjectSettingsFeedback(form, en ? 'Changes saved.' : 'Modifications enregistrées.');
    });

    form.addEventListener('click', async (event) => {
      const action = event.target?.closest?.('[data-danger-action]')?.dataset?.dangerAction;
      if (!action) return;
      if (action === 'clear-memory') {
        const confirmed = await showConfirmDialog({
          title: en ? 'Clear project memory?' : 'Vider la mémoire du projet ?',
          message: en
            ? 'The persistent context (goals, preferences, durable information) saved for this project will be permanently deleted.'
            : 'Le contexte persistant (objectifs, préférences, informations durables) enregistré pour ce projet sera définitivement supprimé.',
          confirmLabel: en ? 'Clear memory' : 'Vider la mémoire'
        });
        if (!confirmed) return;
        project.memory = '';
        project.updatedAt = Date.now();
        saveProjectsState();
        showProjectSettingsFeedback(form, en ? 'Project memory cleared.' : 'Mémoire du projet vidée.');
      } else if (action === 'unlink-sources') {
        const confirmed = await showConfirmDialog({
          title: en ? 'Unlink all sources?' : 'Délier toutes les sources ?',
          message: en
            ? 'Documents will remain available in the global Library, but will no longer be linked to this project.'
            : 'Les documents resteront disponibles dans la Bibliothèque globale, mais ne seront plus rattachés à ce projet.',
          confirmLabel: en ? 'Unlink sources' : 'Délier les sources'
        });
        if (!confirmed) return;
        getProjectDocuments(project.id).forEach((doc) => detachDocumentFromProject(doc, project.id));
        saveKnowledgeLibrary();
        renderProjectList();
        showProjectSettingsFeedback(form, en ? 'Sources unlinked from project.' : 'Sources déliées du projet.');
      } else if (action === 'delete-project') {
        requestProjectDeletion(project.id);
      }
    });

    container.appendChild(form);
  }

  function formatSettingsTimestamp(value) {
    if (!value) return currentLanguage === 'en' ? 'never' : 'jamais';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return currentLanguage === 'en' ? 'never' : 'jamais';
    return date.toLocaleString(currentLanguage === 'en' ? 'en-US' : 'fr-FR', { dateStyle: 'medium', timeStyle: 'short' });
  }

  function showAssistantFeedback(message, type = 'success') {
    if (!settingsSections) return;
    let banner = settingsSections.querySelector('.ai-assistant-settings-feedback');
    if (!banner) {
      banner = document.createElement('p');
      banner.className = 'ai-assistant-settings-feedback';
      banner.setAttribute('role', 'status');
      banner.setAttribute('aria-live', 'polite');
      settingsSections.prepend(banner);
    }
    banner.textContent = message;
    banner.classList.remove('is-success', 'is-error');
    banner.classList.add(type === 'error' ? 'is-error' : 'is-success');
    banner.hidden = false;
    window.clearTimeout(banner._hideTimer);
    banner._hideTimer = window.setTimeout(() => { banner.hidden = true; }, 5000);
  }

  function buildBackupBundle() {
    return {
      schema: 'digitalblueskye-ai-assistant-backup',
      version: 1,
      exportedAt: new Date().toISOString(),
      sessions: { activeSessionId: sessionsState.activeSessionId, sessions: sessionsState.sessions },
      projects: { activeProjectId: projectsState.activeProjectId, projects: projectsState.projects },
      settings: assistantSettingsState
    };
  }

  function downloadBackupBundle(bundle) {
    downloadTextFile(`digitalblueskye-ai-backup-${getProjectExportDateStamp()}.json`, JSON.stringify(bundle, null, 2), 'application/json;charset=utf-8');
  }

  function isValidBackupBundle(payload) {
    return Boolean(
      payload
      && payload.schema === 'digitalblueskye-ai-assistant-backup'
      && payload.sessions && Array.isArray(payload.sessions.sessions)
      && payload.projects && Array.isArray(payload.projects.projects)
      && payload.settings && typeof payload.settings === 'object'
    );
  }

  function exportFullBackup() {
    let feedback;
    try {
      downloadBackupBundle(buildBackupBundle());
      assistantSettingsState.data.lastBackupAt = new Date().toISOString();
      saveAssistantSettingsState();
      feedback = { message: currentLanguage === 'en' ? 'Backup created successfully.' : 'Sauvegarde créée avec succès.', type: 'success' };
    } catch (error) {
      assistantLog('error', 'backup_export_failed', { reason: error?.message || 'unknown' });
      feedback = { message: currentLanguage === 'en' ? 'Backup failed.' : 'La sauvegarde a échoué.', type: 'error' };
    }
    renderSettingsView();
    showAssistantFeedback(feedback.message, feedback.type);
  }

  function exportActiveConversationFromSettings() {
    const session = getActiveSession();
    if (!session || !normalizeHistory(session.history || []).length) {
      showAssistantFeedback(currentLanguage === 'en' ? 'No active conversation to export.' : 'Aucune conversation active à exporter.', 'error');
      return;
    }
    exportConversationById(session.id);
    assistantSettingsState.data.lastExportAt = new Date().toISOString();
    saveAssistantSettingsState();
    renderSettingsView();
    showAssistantFeedback(currentLanguage === 'en' ? 'Active conversation exported.' : 'Conversation active exportée.', 'success');
  }

  async function exportActiveProjectFromSettings() {
    const project = getActiveProject();
    if (!project) {
      showAssistantFeedback(currentLanguage === 'en' ? 'No active project to export.' : 'Aucun projet actif à exporter.', 'error');
      return;
    }
    await exportProjectZip(project.id);
    assistantSettingsState.data.lastProjectExportAt = new Date().toISOString();
    saveAssistantSettingsState();
    renderSettingsView();
    showAssistantFeedback(currentLanguage === 'en' ? 'Active project exported (ZIP).' : 'Projet actif exporté (ZIP).', 'success');
  }

  function restoreFromBackupFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      let payload = null;
      try {
        payload = JSON.parse(String(reader.result || ''));
      } catch (error) {
        showAssistantFeedback(currentLanguage === 'en' ? 'Restore failed: the file is not valid JSON.' : 'Restauration échouée : le fichier n\'est pas un JSON valide.', 'error');
        return;
      }
      if (!isValidBackupBundle(payload)) {
        showAssistantFeedback(currentLanguage === 'en' ? 'Restore failed: this file does not match the expected backup format.' : 'Restauration échouée : ce fichier ne correspond pas au format de sauvegarde attendu.', 'error');
        return;
      }
      try {
        downloadBackupBundle(buildBackupBundle());
        const restoredAt = new Date().toISOString();
        const restoredSettings = {
          ...payload.settings,
          data: { ...(payload.settings.data || {}), lastRestoreAt: restoredAt }
        };
        localStorage.setItem(conversationStorageKey, JSON.stringify({ version: 2, savedAt: restoredAt, ...payload.sessions }));
        localStorage.setItem(projectsStorageKey, JSON.stringify({ version: 1, savedAt: restoredAt, ...payload.projects }));
        localStorage.setItem(settingsStorageKey, JSON.stringify({ version: 3, savedAt: restoredAt, ...restoredSettings }));
        showAssistantFeedback(currentLanguage === 'en'
          ? 'Restore successful (a backup of the previous state was downloaded). Reloading...'
          : 'Restauration réussie (une sauvegarde de l\'état précédent a été téléchargée). Rechargement...', 'success');
        window.setTimeout(() => window.location.reload(), 1500);
      } catch (error) {
        assistantLog('error', 'backup_restore_failed', { reason: error?.message || 'unknown' });
        showAssistantFeedback(currentLanguage === 'en' ? 'Restore failed while writing local data.' : 'Restauration échouée lors de l\'écriture des données locales.', 'error');
      }
    };
    reader.onerror = () => {
      showAssistantFeedback(currentLanguage === 'en' ? 'Restore failed: unable to read the file.' : 'Restauration échouée : impossible de lire le fichier.', 'error');
    };
    reader.readAsText(file);
  }

  function triggerRestoreFilePicker() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (file) restoreFromBackupFile(file);
    });
    input.click();
  }

  function renderSettingsRedirectSection(section, items = [], note = '') {
    if (note) {
      const intro = document.createElement('p');
      intro.className = 'ai-assistant-project-empty';
      intro.textContent = note;
      section.appendChild(intro);
    }
    items.forEach((item) => {
      const link = document.createElement('a');
      link.className = 'ai-assistant-settings-link';
      link.href = item.href;
      link.innerHTML = `<strong>${escapeHtml(item.label)}</strong><span>${escapeHtml(item.detail)}</span>`;
      section.appendChild(link);
    });
  }

  function renderSettingsView() {
    if (!settingsSections) return;
    const en = currentLanguage === 'en';
    const sections = [
      {
        title: en ? 'Profile' : 'Profil',
        note: en
          ? 'Personal preferences stay in your profile: voice, audio, language, microphone, density, suggestions, visible sources, companion and writing preferences.'
          : 'Les préférences personnelles restent dans Mon profil : voix, audio, langue, micro, densité, suggestions, sources visibles, compagnon et préférences rédactionnelles.',
        links: [
          { label: en ? 'Open voice and display' : 'Ouvrir Voix et affichage', detail: 'profile.html#ai-settings', href: '/profile.html#ai-settings' },
          { label: en ? 'Open answer settings' : 'Ouvrir les réglages des réponses', detail: 'profile.html#preferences', href: '/profile.html#preferences' }
        ]
      },
      {
        title: en ? 'Active project' : 'Projet actif',
        note: en
          ? 'Project RAG, passages, global library usage, citations, sources and project memory stay in the active project workspace.'
          : 'Le RAG projet, les passages, la bibliothèque globale, les citations, les sources et la mémoire restent dans l’espace du projet actif.',
        links: [
          { label: en ? 'Open project settings' : 'Ouvrir les paramètres du projet', detail: en ? 'Project > Settings' : 'Projet > Paramètres', href: '#project-rag-settings' },
          { label: en ? 'Manage project RAG' : 'Gérer le RAG du projet', detail: en ? 'Project > Settings > RAG' : 'Projet > Paramètres > RAG', href: '#project-rag-settings' },
          { label: en ? 'Manage project sources' : 'Gérer les sources du projet', detail: en ? 'Project > Sources' : 'Projet > Sources', href: '#project-sources' }
        ]
      },
      {
        title: 'Studio',
        note: en
          ? 'Technical settings stay in Digital Blue Skye Studio: Tavily, web search, models, fallback, global RAG, documents, quotas, costs and diagnostics.'
          : 'Les réglages techniques restent dans Digital Blue Skye Studio : Tavily, recherche web, modèles, fallback, RAG global, documents, quotas, coûts et diagnostics.',
        links: [
          { label: en ? 'Open Web Search / Tavily' : 'Ouvrir Recherche Web / Tavily', detail: en ? 'Studio > AI & Automation' : 'Studio > IA & Automatisation', href: '/admin/index.html#studio-tavily' },
          { label: en ? 'Open global document RAG' : 'Ouvrir RAG documentaire global', detail: en ? 'Studio > AI & Automation' : 'Studio > IA & Automatisation', href: '/admin/index.html#studio-rag' },
          { label: en ? 'Open Documents' : 'Ouvrir Documents', detail: 'Studio > Documents', href: '/admin/index.html#documents' },
          { label: en ? 'Open quotas & costs' : 'Ouvrir Quotas & coûts', detail: en ? 'Studio > AI & Automation' : 'Studio > IA & Automatisation', href: '/admin/index.html#studio-quotas' }
        ]
      },
      {
        title: en ? 'Local data' : 'Données',
        note: en
          ? 'Personal local data is in your profile. Exports and backups stay here temporarily before moving to Studio.'
          : 'Les données locales personnelles sont dans Mon profil. Les exports et sauvegardes restent ici temporairement, avant leur déplacement vers le Studio.'
      }
    ];
    settingsSections.innerHTML = '';
    sections.forEach((config) => {
      const section = document.createElement('section');
      section.className = 'ai-assistant-settings-section';
      const heading = document.createElement('h4');
      heading.textContent = config.title;
      section.appendChild(heading);
      if (config.title === 'Données' || config.title === 'Local data') {
        renderSettingsRedirectSection(section, [{ label: en ? 'Open local data' : 'Ouvrir Données locales', detail: 'profile.html#local-data', href: '/profile.html#local-data' }], config.note);
        renderDataSettingsSection(section);
        settingsSections.appendChild(section);
        return;
      }
      renderSettingsRedirectSection(section, config.links || [], config.note);
      settingsSections.appendChild(section);
    });
  }

  function renderVoiceSettingsSection(section) {
    const label = document.createElement('label');
    label.innerHTML = `<span>${currentLanguage === 'en' ? 'Assistant voice' : 'Voix de l’assistant'}</span><select id="ai-assistant-settings-voice-select" class="ai-assistant-voice-select"></select>`;
    section.appendChild(label);
    const note = document.createElement('p');
    note.className = 'ai-assistant-project-empty';
    note.textContent = currentLanguage === 'en'
      ? 'The selected voice is saved locally in this browser and used for text-to-speech playback.'
      : 'La voix sélectionnée est enregistrée localement dans ce navigateur et utilisée pour la lecture vocale des réponses.';
    section.appendChild(note);
  }

  function handleSettingsRedirectHash(hash) {
    if (hash === '#project-settings' || hash === '#project-rag-settings') {
      navigateToProjectTab('settings', { focusRag: true });
      return;
    }
    if (hash === '#project-sources') {
      navigateToProjectTab('sources');
    }
  }

  function renderDataSettingsSection(section) {
    const data = assistantSettingsState.data || {};
    const rows = [
      {
        label: currentLanguage === 'en' ? 'Export active conversation' : 'Exporter la conversation active',
        statusLabel: currentLanguage === 'en' ? 'Last export' : 'Dernier export',
        timestamp: data.lastExportAt,
        action: 'export-conversation'
      },
      {
        label: currentLanguage === 'en' ? 'Export active project (ZIP)' : 'Exporter le projet actif (ZIP)',
        statusLabel: currentLanguage === 'en' ? 'Last project export' : 'Dernier export projet',
        timestamp: data.lastProjectExportAt,
        action: 'export-project'
      },
      {
        label: currentLanguage === 'en' ? 'Create a full backup' : 'Créer une sauvegarde complète',
        statusLabel: currentLanguage === 'en' ? 'Last backup' : 'Dernière sauvegarde',
        timestamp: data.lastBackupAt,
        action: 'backup'
      },
      {
        label: currentLanguage === 'en' ? 'Restore a backup' : 'Restaurer une sauvegarde',
        statusLabel: currentLanguage === 'en' ? 'Last restore' : 'Dernière restauration',
        timestamp: data.lastRestoreAt,
        action: 'restore'
      }
    ];
    rows.forEach((row) => {
      const wrapper = document.createElement('div');
      wrapper.className = 'ai-assistant-settings-data-row';
      const status = document.createElement('span');
      status.className = 'ai-assistant-settings-data-status';
      status.textContent = `${row.statusLabel} : ${formatSettingsTimestamp(row.timestamp)}`;
      const actions = document.createElement('div');
      actions.className = 'ai-assistant-project-source-actions';
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.settingsAction = row.action;
      button.textContent = row.label;
      actions.appendChild(button);
      wrapper.appendChild(status);
      wrapper.appendChild(actions);
      section.appendChild(wrapper);
    });
    const note = document.createElement('p');
    note.className = 'ai-assistant-project-empty';
    note.textContent = currentLanguage === 'en'
      ? 'Restoring a backup overwrites local conversations, projects and settings on this device after automatically downloading a backup of the current state.'
      : 'Restaurer une sauvegarde écrase les conversations, projets et réglages locaux de cet appareil, après téléchargement automatique d\'une sauvegarde de l\'état actuel.';
    section.appendChild(note);
  }

  function renderCurrentConversation() {
    if (!messagesContainer) return;
    renderRagStatus();
    messagesContainer.innerHTML = '';
    const active = getActiveSession();
    chatHistory = active?.history ? [...active.history] : [];
    if (!chatHistory.length) { addMessage('bot', i18n.greeting); return; }
    for (const msg of chatHistory) {
      if (msg.agentRun && window.DBSMissions) messagesContainer.append(window.DBSMissions.card(normalizeAgentRun(msg.agentRun)));
      const restoredBubble = addMessage(msg.role === 'assistant' ? 'bot' : 'user', msg.content, { ragSourcesUsed: msg.ragSourcesUsed, webSourcesUsed: msg.webSourcesUsed });
      // Seules les vraies entrées assistant de l'historique sont
      // régénérables (jamais le message d'accueil ni les notices, qui ne
      // figurent pas dans chatHistory).
      // Une mission de l'agent non plus : la relance passerait par le chat et effacerait sa trace.
      attachAgentRun(restoredBubble, normalizeAgentRun(msg.agentRun), msg.content);
      showBubbleModel(restoredBubble, msg.model, msg.at);
      if (msg.role === 'assistant' && !msg.agentRun) markBubbleRegenerable(restoredBubble);
    }
  }

  // Remplace l'ancienne bande textuelle "Projet actif : X - RAG ... - N
  // sources" par une mise en evidence lumineuse (bordure verte) directement
  // sur le projet concerne dans le rail (voir .is-context-active dans
  // renderProjectList() / style.css). Le parametre status n'a plus d'usage
  // visuel ici mais reste accepte pour ne pas casser les appels existants.
  function renderRagStatus() {
    if (ragStatus) ragStatus.hidden = true;
    renderProjectList();
  }

  function closeLibraryCardMenu() {
    if (!libraryCardMenu) return;
    libraryCardMenu.classList.remove('is-open');
    libraryCardMenu.setAttribute('aria-hidden', 'true');
    activeLibraryMenuDocId = '';
  }

  function openLibraryCardMenu(event, docId) {
    if (!libraryCardMenu || !docId) return;
    event.preventDefault();
    activeLibraryMenuDocId = docId;
    libraryCardMenu.classList.add('is-open');
    libraryCardMenu.setAttribute('aria-hidden', 'false');
    const rect = libraryView?.getBoundingClientRect();
    const left = rect ? event.clientX - rect.left : event.clientX;
    const top = rect ? event.clientY - rect.top : event.clientY;
    libraryCardMenu.style.left = `${Math.max(14, Math.min(left, (rect?.width || 360) - 190))}px`;
    libraryCardMenu.style.top = `${Math.max(14, top)}px`;
  }

  function closeMediaPreview() {
    if (!mediaPreview) return;
    mediaPreview.hidden = true;
    mediaPreview.setAttribute('aria-hidden', 'true');
    activePreviewDocId = '';
    if (mediaPreviewBody) mediaPreviewBody.innerHTML = '';
  }

  function setLibraryViewOpen(open) {
    setWorkspaceView(open ? 'library' : 'chat');
    if (open) {
      closeAttachMenu();
      closeSessionContextMenu();
      // Sur mobile (rail/contenu exclusifs) : refermer le rail pour laisser
      // la bibliotheque prendre toute la largeur, sinon elle reste cachee
      // derriere le rail encore ouvert (meme correctif que openProject/
      // createNewSession).
      if (panelsMustBeExclusive() && panel?.classList.contains('has-history-open')) {
        setHistoryPanelOpen(false, false);
      }
    }
  }

  function persistActiveConversation() {
    const active = getActiveSession();
    if (!active) return;
    active.history = normalizeHistory(chatHistory);
    active.updatedAt = Date.now();
    if (!active.customTitle) active.title = titleFromHistory(active.history);
    active.summary = buildConversationSummary(active.history);
    saveSessionsState();
    renderSessionOptions();
  }

  async function renameSessionById(sessionId) {
    const session = getSessionById(sessionId);
    if (!session) return;
    const currentTitle = getSessionDisplayTitle(session);
    const cleanTitle = await window.DBSDialog?.prompt({
      title: currentLanguage === 'en' ? 'Rename conversation' : 'Renommer la discussion',
      label: i18n.renameDiscussionPrompt,
      value: currentTitle,
      maxLength: 120
    });
    if (!cleanTitle) return;
    session.title = cleanTitle;
    session.customTitle = true;
    session.updatedAt = Date.now();
    saveSessionsState();
    renderSessionOptions();
    if (panel?.classList.contains('is-project-view')) renderProjectWorkspace();
  }

  function switchSession(sessionId) {
    if (!sessionsState.sessions.some((s) => s.id === sessionId)) return;
    setLibraryViewOpen(false);
    sessionsState.activeSessionId = sessionId;
    const session = getSessionById(sessionId);
    projectsState.activeProjectId = getProjectById(session?.projectId)?.id || projectsState.activeProjectId || '';
    saveProjectsState();
    saveSessionsState();
    renderSessionOptions();
    renderCurrentConversation();
    // Sur fenetre etroite la sidebar est un tiroir qui couvre le chat : on le
    // referme apres selection pour revenir a la conversation choisie.
    if (panelsMustBeExclusive() && panel?.classList.contains('has-history-open')) {
      setHistoryPanelOpen(false, false);
    }
  }

  // Nouvelle discussion STANDALONE (bouton "Nouvelle discussion" du panneau /
  // du rail) : independante de tout projet, affichee dans "Discussions récentes".
  function createNewSession() {
    setLibraryViewOpen(false);
    const next = makeDefaultSession(null);
    sessionsState.sessions.unshift(next);
    sessionsState.sessions = sessionsState.sessions.slice(0, maxStoredSessions);
    sessionsState.activeSessionId = next.id;
    saveSessionsState();
    setWorkspaceView('chat');
    renderSessionOptions();
    renderCurrentConversation();
    if (panelsMustBeExclusive() && panel?.classList.contains('has-history-open')) {
      setHistoryPanelOpen(false, false);
    }
  }

  // Nouvelle conversation RATTACHEE a un projet (bouton de la page projet) :
  // elle apparait dans la page du projet, pas dans "Discussions récentes".
  function createProjectConversation(projectId) {
    const project = getProjectById(projectId);
    if (!project) return;
    setLibraryViewOpen(false);
    const next = makeDefaultSession(project.id);
    sessionsState.sessions.unshift(next);
    sessionsState.sessions = sessionsState.sessions.slice(0, maxStoredSessions);
    sessionsState.activeSessionId = next.id;
    projectsState.activeProjectId = project.id;
    saveSessionsState();
    saveProjectsState();
    setWorkspaceView('chat');
    renderSessionOptions();
    renderCurrentConversation();
  }

  function formatExportDate(value) {
    const date = new Date(value || Date.now());
    if (Number.isNaN(date.getTime())) return new Date().toISOString();
    return date.toISOString();
  }

  function buildConversationMarkdown(session, project = null) {
    const title = getSessionDisplayTitle(session);
    const history = normalizeHistory(session?.history || []);
    const exportedAt = formatExportDate(Date.now());
    const languageLabel = currentLanguage === 'en' ? 'English' : 'Français';
    const lines = [
      `# ${title}`,
      '',
      `- Export: ${exportedAt}`,
      `- Language: ${languageLabel}`,
      `- Projet associe: ${project?.name || getProjectName(session?.projectId)}`,
      `- Conversation ID: ${session?.id || ''}`,
      `- Creation: ${formatExportDate(session?.createdAt)}`,
      `- Derniere mise a jour: ${formatExportDate(session?.updatedAt)}`,
      `- Messages: ${history.length}`,
      ''
    ];

    const summary = normalizeSessionSummary(session?.summary);
    if (summary) {
      lines.push('## Mémoire de conversation', '', summary, '');
    }

    lines.push('## Echanges', '');
    history.forEach((entry, index) => {
      const label = entry.role === 'assistant'
        ? (currentLanguage === 'en' ? 'Assistant' : 'Assistant')
        : (currentLanguage === 'en' ? 'User' : 'Utilisateur');
      lines.push('---', '', `### ${index + 1}. ${label}`, '', entry.content, '');
    });

    return lines.join('\n').trim() + '\n';
  }

  // Le Studio compte les exports : le fichier lui-même reste dans le navigateur.
  // Le fichier part avec le signalement : le Studio peut ainsi le retélécharger.
  async function reportChatExport(format, failed = false, session = getActiveSession()) {
    const { blob, ...file } = lastDownload || {};
    const content = blob && !failed && blob.size <= 1400000 ? await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
      reader.onerror = () => resolve('');
      reader.readAsDataURL(blob);
    }) : '';
    callRagRemote({
      mode: 'event', event_type: 'chat_exported', format: format.toLowerCase(), failed,
      sessionId: session?.id || '', projectId: session?.projectId || '',
      ...file, content
    }).catch(() => {});
  }

  function exportConversationById(sessionId = sessionsState.activeSessionId) {
    const session = getSessionById(sessionId);
    const history = normalizeHistory(session?.history || []);
    if (!session || !history.length) {
      addMessage('bot', i18n.exportChatEmpty);
      return;
    }
    session.history = history;
    session.summary = buildConversationSummary(session.history);
    saveSessionsState();
    const baseName = slugifyDocumentTitle(`digital-blue-skye-ai-${getSessionDisplayTitle(session)}`);
    downloadBlob(new Blob([buildConversationMarkdown(session)], { type: 'text/markdown;charset=utf-8' }), `${baseName}.md`);
    reportChatExport('md', false, session);
  }

  function exportActiveConversation() {
    exportConversationById(sessionsState.activeSessionId);
  }

  function deleteSessionById(sessionId = sessionsState.activeSessionId) {
    if (!sessionsState.sessions.length) return;
    const wasActive = sessionId === sessionsState.activeSessionId;
    trackDeletedSessionId(sessionId);
    sessionsState.sessions = sessionsState.sessions.filter((s) => s.id !== sessionId);
    if (!sessionsState.sessions.length) {
      const fallback = makeDefaultSession();
      sessionsState.sessions = [fallback];
      sessionsState.activeSessionId = fallback.id;
    } else if (wasActive || !getSessionById(sessionsState.activeSessionId)) {
      sessionsState.activeSessionId = sessionsState.sessions[0].id;
    }
    saveSessionsState();
    renderSessionOptions();
    if (panel?.classList.contains('is-project-view')) renderProjectWorkspace();
    if (wasActive) renderCurrentConversation();
  }

  async function requestSessionDeletion(sessionId) {
    const session = getSessionById(sessionId);
    if (!session) return;
    const en = currentLanguage === 'en';
    // Une discussion vide n'a rien à perdre : pas de confirmation.
    const confirmed = !normalizeHistory(session.history).length || await showConfirmDialog({
      title: en ? 'Delete this conversation?' : 'Supprimer cette discussion ?',
      message: en
        ? `“${getSessionDisplayTitle(session)}” and its messages will be permanently deleted.`
        : `« ${getSessionDisplayTitle(session)} » et ses messages seront définitivement supprimés.`,
      confirmLabel: en ? 'Delete' : 'Supprimer'
    });
    if (confirmed) deleteSessionById(sessionId);
  }

  function getStoredVoicePreferences() {
    try {
      const raw = localStorage.getItem(voicePreferenceStorageKey);
      if (!raw) return { fr: '', en: '' };
      const parsed = JSON.parse(raw);
      return { fr: typeof parsed.fr === 'string' ? parsed.fr : '', en: typeof parsed.en === 'string' ? parsed.en : '' };
    } catch (error) { return { fr: '', en: '' }; }
  }

  function setStoredVoicePreference(lang, voiceURI) {
    const current = getStoredVoicePreferences();
    current[lang] = typeof voiceURI === 'string' ? voiceURI : '';
    try { localStorage.setItem(voicePreferenceStorageKey, JSON.stringify(current)); } catch (error) {}
    try { window.DBSAuth?.saveAssistantPreferences?.({ aiVoice: voiceURI || 'auto' }); } catch (error) {}
  }

  function getStoredVoicePreference(lang) {
    try {
      const profileVoice = window.DBSAuth?.getAssistantPreferences?.()?.aiVoice;
      if (profileVoice && profileVoice !== 'auto') return profileVoice;
    } catch (error) {}
    return getStoredVoicePreferences()[lang] || '';
  }

  function chooseBestTtsVoice(lang) {
    const candidates = availableTtsVoices.filter((voice) => {
      const voiceLang = normalizeLanguage(voice.lang);
      return lang === 'en' ? voiceLang === 'en' : voiceLang === 'fr';
    });
    if (!candidates.length) return null;
    const preferredNames = preferredVoiceNames[lang] || [];
    let bestVoice = candidates[0], bestScore = -Infinity;
    for (const voice of candidates) {
      const name = (voice.name || '').toLowerCase();
      let score = 0;
      const preferredIndex = preferredNames.findIndex((needle) => name.includes(needle.toLowerCase()));
      if (preferredIndex >= 0) score += 150 - preferredIndex * 12;
      if (/enhanced|premium|neural|natural/.test(name)) score += 40;
      if (/compact/.test(name)) score -= 25;
      if (voice.default) score += 8;
      if (score > bestScore) { bestScore = score; bestVoice = voice; }
    }
    return bestVoice;
  }

  function getVoicesForLanguage(lang) {
    return availableTtsVoices.filter((voice) => {
      const voiceLang = normalizeLanguage(voice.lang);
      return lang === 'en' ? voiceLang === 'en' : voiceLang === 'fr';
    });
  }

  function resolveVoiceForLanguage(lang) {
    const preferredVoiceURI = getStoredVoicePreference(lang);
    const candidates = getVoicesForLanguage(lang);
    if (preferredVoiceURI) {
      const manuallySelectedVoice = candidates.find((voice) => voice.voiceURI === preferredVoiceURI);
      if (manuallySelectedVoice) return manuallySelectedVoice;
    }
    return chooseBestTtsVoice(lang);
  }

  function populateVoiceSelect(lang) {
    const candidates = getVoicesForLanguage(lang);
    const preferredVoiceURI = getStoredVoicePreference(lang);
    const bestVoice = chooseBestTtsVoice(lang);
    const selectedVoice = selectedTtsVoices[lang] || bestVoice;
    const selects = [voiceSelect, document.getElementById('ai-assistant-settings-voice-select')]
      .filter((select) => select && !select.classList.contains('ai-assistant-voice-select-composer'));
    selects.forEach((select) => {
      select.innerHTML = '';
      const autoOption = document.createElement('option');
      autoOption.value = '';
      autoOption.textContent = i18n.voiceSelectAuto;
      select.appendChild(autoOption);
      candidates.forEach((voice) => {
        const option = document.createElement('option');
        option.value = voice.voiceURI;
        option.textContent = voice.name || voice.voiceURI;
        select.appendChild(option);
      });
      if (preferredVoiceURI && candidates.some((voice) => voice.voiceURI === preferredVoiceURI)) {
        select.value = preferredVoiceURI;
      } else {
        select.value = '';
        if (selectedVoice && selectedVoice.voiceURI !== (bestVoice?.voiceURI || '')) select.value = selectedVoice.voiceURI;
      }
    });
  }

  function refreshTtsVoices() {
    if (!window.speechSynthesis) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return;
    availableTtsVoices = voices;
    selectedTtsVoices.fr = resolveVoiceForLanguage('fr');
    selectedTtsVoices.en = resolveVoiceForLanguage('en');
    populateVoiceSelect(currentLanguage);
  }

  if (window.speechSynthesis) {
    refreshTtsVoices();
    window.speechSynthesis.addEventListener('voiceschanged', refreshTtsVoices);
  }

  if (voiceSelect) {
    voiceSelect.addEventListener('change', () => {
      const activeLang = currentLanguage === 'en' ? 'en' : 'fr';
      const selectedVoiceURI = voiceSelect.value || '';
      setStoredVoicePreference(activeLang, selectedVoiceURI);
      selectedTtsVoices[activeLang] = resolveVoiceForLanguage(activeLang);
      populateVoiceSelect(activeLang);
    });
  }

  function ensureAssistantFileInput() {
    if (fileInput && document.contains(fileInput)) {
      const target = panel || document.body;
      if (target && fileInput.parentElement !== target) target.appendChild(fileInput);
      return fileInput;
    }
    fileInput = document.getElementById('ai-assistant-file-input');
    if (fileInput) {
      const target = panel || document.body;
      if (target && fileInput.parentElement !== target) target.appendChild(fileInput);
      return fileInput;
    }
    fileInput = document.createElement('input');
    fileInput.id = 'ai-assistant-file-input';
    fileInput.type = 'file';
    fileInput.multiple = true;
    fileInput.className = 'ai-assistant-file-input';
    (panel || document.body).appendChild(fileInput);
    return fileInput;
  }

  function openAssistantFilePicker(libraryMode = false, projectId = null) {
    const inputEl = ensureAssistantFileInput();
    if (!inputEl) return;
    isLibraryImportMode = Boolean(libraryMode);
    pendingKnowledgeImportProjectId = getProjectById(projectId)?.id || null;
    inputEl.value = '';
    assistantLog('debug', 'file_picker_open', { libraryMode: isLibraryImportMode, projectId: pendingKnowledgeImportProjectId });
    inputEl.click();
  }

  function openLibraryFilePicker() {
    const inputEl = document.createElement('input');
    inputEl.type = 'file';
    inputEl.multiple = true;
    inputEl.className = 'ai-assistant-file-input';
    inputEl.setAttribute('aria-hidden', 'true');
    inputEl.addEventListener('change', async () => {
      const files = Array.from(inputEl.files || []);
      assistantLog('debug', 'library_transient_file_picker_change', {
        fileCount: files.length,
        fileNames: files.map((file) => file.name)
      });
      try {
        if (files.length) {
          await importFilesToKnowledgeLibrary(files);
          setLibraryViewOpen(true);
        }
      } finally {
        inputEl.remove();
      }
    }, { once: true });
    (panel || document.body).appendChild(inputEl);
    assistantLog('debug', 'library_transient_file_picker_open', {});
    inputEl.click();
    window.setTimeout(() => {
      if (document.contains(inputEl) && !(inputEl.files || []).length) inputEl.remove();
    }, 60000);
  }

  if (sessionSelect) sessionSelect.addEventListener('change', () => switchSession(sessionSelect.value));
  if (sessionNewButton) sessionNewButton.addEventListener('click', () => createNewSession());
  if (sessionExportButton) sessionExportButton.addEventListener('click', () => exportActiveConversation());
  if (sessionDeleteButton) sessionDeleteButton.addEventListener('click', () => requestSessionDeletion(sessionsState.activeSessionId));
  if (sessionSearchInput) sessionSearchInput.addEventListener('input', () => renderSessionOptions());
  if (projectsToggleButton) {
    projectsToggleButton.addEventListener('click', () => {
      setSidebarSectionCollapsed('projects', !areProjectsCollapsed);
    });
  }
  if (recentToggleButton) {
    recentToggleButton.addEventListener('click', () => {
      setSidebarSectionCollapsed('recent', !areRecentChatsCollapsed);
    });
  }
  if (sessionList) {
    sessionList.addEventListener('click', (event) => {
      const swipeRow = event.target?.closest?.('.ai-assistant-swipe-row');
      const moreButton = event.target?.closest?.('.ai-assistant-swipe-action-more');
      const item = event.target?.closest?.('.ai-assistant-session-item');
      if (moreButton) {
        // stopPropagation obligatoire : sans ca, ce meme clic continue de
        // remonter jusqu'au fermeur global "clic exterieur" (plus bas, sur
        // document) qui refermerait aussitot le menu qu'on vient d'ouvrir,
        // dans le meme evenement.
        event.stopPropagation();
        const sessionId = swipeRow?.querySelector('[data-session-id]')?.dataset?.sessionId;
        if (sessionId) {
          const rect = moreButton.getBoundingClientRect();
          openSessionContextMenu({ clientX: rect.left, clientY: rect.bottom, preventDefault() {} }, sessionId);
        }
        swipeRow?.classList.remove('is-swiped-open');
        return;
      }
      // Volet d'actions ouvert (glissement tactile) : le premier tap referme
      // le volet au lieu de rouvrir la conversation, comme dans les listes a
      // glissement usuelles (Mail, WhatsApp...).
      if (swipeRow?.classList.contains('is-swiped-open')) {
        swipeRow.classList.remove('is-swiped-open');
        return;
      }
      closeSessionContextMenu();
      if (!item?.dataset?.sessionId) return;
      switchSession(item.dataset.sessionId);
    });
    sessionList.addEventListener('contextmenu', (event) => {
      const item = event.target?.closest?.('.ai-assistant-session-item');
      if (!item?.dataset?.sessionId) return;
      openSessionContextMenu(event, item.dataset.sessionId);
    });
    sessionList.addEventListener('dblclick', (event) => {
      const item = event.target?.closest?.('.ai-assistant-session-item');
      if (!item?.dataset?.sessionId) return;
      renameSessionById(item.dataset.sessionId);
    });
    enableSwipeActions(sessionList);
  }
  if (sessionLibraryButton) {
    sessionLibraryButton.addEventListener('click', () => {
      activeLibraryStatus = '';
      setHistoryPanelOpen(true);
      setLibraryViewOpen(true);
    });
  }
  if (projectCreateButton) {
    projectCreateButton.addEventListener('click', createProjectFromPrompt);
  }
  if (projectList) {
    projectList.addEventListener('click', (event) => {
      const swipeRow = event.target?.closest?.('.ai-assistant-swipe-row');
      const moreButton = event.target?.closest?.('.ai-assistant-swipe-action-more');
      const item = event.target?.closest?.('.ai-assistant-project-item');
      if (moreButton) {
        // Voir le commentaire equivalent dans le handler sessionList.
        event.stopPropagation();
        const projectId = swipeRow?.querySelector('[data-project-id]')?.dataset?.projectId;
        if (projectId) {
          const rect = moreButton.getBoundingClientRect();
          openProjectContextMenu({ clientX: rect.left, clientY: rect.bottom, preventDefault() {} }, projectId);
        }
        swipeRow?.classList.remove('is-swiped-open');
        return;
      }
      if (swipeRow?.classList.contains('is-swiped-open')) {
        swipeRow.classList.remove('is-swiped-open');
        return;
      }
      if (!item?.dataset?.projectId || !getProjectById(item.dataset.projectId)) return;
      openProject(item.dataset.projectId);
    });
    projectList.addEventListener('contextmenu', (event) => {
      const item = event.target?.closest?.('.ai-assistant-project-item');
      if (!item?.dataset?.projectId) return;
      openProjectContextMenu(event, item.dataset.projectId);
    });
    enableSwipeActions(projectList);
  }
  if (projectTabs) {
    projectTabs.addEventListener('click', (event) => {
      const tab = event.target?.closest?.('[data-project-tab]')?.dataset?.projectTab;
      if (!tab) return;
      activeProjectTab = tab;
      renderProjectWorkspace();
    });
  }
  if (projectContent) {
    projectContent.addEventListener('click', (event) => {
      const row = event.target?.closest?.('[data-session-id]');
      if (!row?.dataset?.sessionId) return;
      switchSession(row.dataset.sessionId);
    });
    // Menu contextuel (Renommer / Exporter / Supprimer) sur les conversations
    // d'un projet, identique a celui de la sidebar gauche.
    projectContent.addEventListener('contextmenu', (event) => {
      const row = event.target?.closest?.('[data-session-id]');
      if (!row?.dataset?.sessionId) return;
      if (!panel?.classList.contains('has-history-open')) setHistoryPanelOpen(true);
      openSessionContextMenu(event, row.dataset.sessionId);
    });
    projectContent.addEventListener('dblclick', (event) => {
      const row = event.target?.closest?.('[data-session-id]');
      if (!row?.dataset?.sessionId) return;
      renameSessionById(row.dataset.sessionId);
    });
  }
  if (settingsOpenButton) {
    settingsOpenButton.addEventListener('click', () => {
      // Ouvrir les Paramètres ne doit plus deployer la sidebar gauche.
      setWorkspaceView('settings');
    });
  }
  if (settingsSections) {
    settingsSections.addEventListener('change', (event) => {
      if (event.target?.id === 'ai-assistant-settings-voice-select') {
        const activeLang = currentLanguage === 'en' ? 'en' : 'fr';
        setStoredVoicePreference(activeLang, event.target.value || '');
        selectedTtsVoices[activeLang] = resolveVoiceForLanguage(activeLang);
        populateVoiceSelect(activeLang);
        return;
      }
      const path = event.target?.dataset?.settingsPath;
      if (!path) return;
      const [group, key] = path.split('.');
      if (!assistantSettingsState[group]) assistantSettingsState[group] = {};
      assistantSettingsState[group][key] = event.target.type === 'checkbox' ? Boolean(event.target.checked) : event.target.value;
      saveAssistantSettingsState();
    });
    settingsSections.addEventListener('click', (event) => {
      const redirect = event.target?.closest?.('.ai-assistant-settings-link[href^="#"]');
      if (redirect) {
        event.preventDefault();
        handleSettingsRedirectHash(redirect.getAttribute('href') || '');
        return;
      }
      const action = event.target?.closest?.('[data-settings-action]')?.dataset?.settingsAction;
      if (!action) return;
      if (action === 'export-conversation') exportActiveConversationFromSettings();
      else if (action === 'export-project') exportActiveProjectFromSettings();
      else if (action === 'backup') exportFullBackup();
      else if (action === 'restore') triggerRestoreFilePicker();
    });
  }
  if (projectContextMenu) {
    projectContextMenu.addEventListener('click', (event) => {
      const exportFormat = event.target?.closest?.('[data-project-export]')?.dataset?.projectExport;
      if (exportFormat) {
        const projectId = activeContextProjectId;
        closeProjectContextMenu();
        handleProjectExportAction(exportFormat, projectId);
        return;
      }
      const sourceAction = event.target?.closest?.('[data-project-source-action]')?.dataset?.projectSourceAction;
      if (sourceAction) {
        const projectId = activeContextProjectId;
        closeProjectContextMenu();
        handleProjectSourceAction(sourceAction, projectId);
        return;
      }
      const action = event.target?.closest?.('[data-project-action]')?.dataset?.projectAction;
      const projectId = activeContextProjectId;
      if (action === 'export-menu' || action === 'sources-menu') return;
      closeProjectContextMenu();
      handleProjectMenuAction(action, projectId);
    });
  }
  if (libraryImportButton) {
    libraryImportButton.addEventListener('click', () => {
      activeLibraryStatus = '';
      openLibraryFilePicker();
    });
  }
  if (libraryLayoutGridButton) libraryLayoutGridButton.addEventListener('click', () => setKnowledgeLibraryLayout('grid'));
  if (libraryLayoutListButton) libraryLayoutListButton.addEventListener('click', () => setKnowledgeLibraryLayout('list'));
  if (libraryClearButton) {
    libraryClearButton.addEventListener('click', async () => {
      const en = currentLanguage === 'en';
      const confirmed = await showConfirmDialog({
        title: en ? 'Clear the library?' : 'Vider la bibliothèque ?',
        message: en
          ? 'All its documents and their original files will be permanently deleted from this device and from your account.'
          : 'Tous ses documents et leurs fichiers d’origine seront définitivement supprimés de cet appareil et de votre compte.',
        confirmLabel: en ? 'Clear' : 'Vider'
      });
      if (!confirmed) return;
      const removedIds = (knowledgeLibrary.documents || []).map((doc) => doc.id);
      removedIds.forEach(trackDeletedDocumentId);
      knowledgeLibrary = { version: 1, documents: [] };
      activeLibraryStatus = '';
      await clearKnowledgeOriginalFiles();
      saveKnowledgeLibrary();
      deleteDocumentsRemotely(removedIds);
    });
  }
  if (libraryGrid) {
    libraryGrid.addEventListener('click', (event) => {
      const card = event.target?.closest?.('.ai-assistant-media-card');
      if (!card?.dataset?.docId) return;
      const doc = getKnowledgeDocumentById(card.dataset.docId);
      if (doc) openKnowledgeDocumentPreview(doc);
    });
    libraryGrid.addEventListener('contextmenu', (event) => {
      const card = event.target?.closest?.('.ai-assistant-media-card');
      if (!card?.dataset?.docId) return;
      openLibraryCardMenu(event, card.dataset.docId);
    });
  }
  if (libraryMenuShareButton) {
    libraryMenuShareButton.addEventListener('click', () => {
      const doc = getKnowledgeDocumentById(activeLibraryMenuDocId);
      closeLibraryCardMenu();
      if (doc) shareKnowledgeDocument(doc);
    });
  }
  if (libraryMenuChatButton) {
    libraryMenuChatButton.addEventListener('click', () => {
      const doc = getKnowledgeDocumentById(activeLibraryMenuDocId);
      closeLibraryCardMenu();
      if (doc) showKnowledgeDocumentInChat(doc);
    });
  }
  if (libraryMenuDeleteButton) {
    libraryMenuDeleteButton.addEventListener('click', async () => {
      const docId = activeLibraryMenuDocId;
      const doc = getKnowledgeDocumentById(docId);
      closeLibraryCardMenu();
      if (!doc) return;
      const en = currentLanguage === 'en';
      const confirmed = await showConfirmDialog({
        title: en ? 'Delete this document?' : 'Supprimer ce document ?',
        message: en
          ? `“${doc.name}” will be permanently deleted from the library and from the projects that use it.`
          : `« ${doc.name} » sera définitivement supprimé de la bibliothèque et des projets qui l’utilisent.`,
        confirmLabel: en ? 'Delete' : 'Supprimer'
      });
      if (confirmed) await deleteKnowledgeDocument(docId);
    });
  }
  if (libraryView) {
    libraryView.addEventListener('click', (event) => {
      if (!libraryCardMenu?.classList.contains('is-open')) return;
      if (libraryCardMenu.contains(event.target)) return;
      closeLibraryCardMenu();
    });
  }
  if (mediaPreviewCloseButton) mediaPreviewCloseButton.addEventListener('click', () => closeMediaPreview());
  if (mediaPreview) {
    mediaPreview.addEventListener('click', (event) => {
      if (event.target === mediaPreview) closeMediaPreview();
    });
  }
  if (mediaPreviewDownloadButton) {
    mediaPreviewDownloadButton.addEventListener('click', () => {
      const doc = getKnowledgeDocumentById(activePreviewDocId);
      if (doc) downloadKnowledgeDocument(doc);
    });
  }
  if (mediaPreviewShareButton) {
    mediaPreviewShareButton.addEventListener('click', () => {
      const doc = getKnowledgeDocumentById(activePreviewDocId);
      if (doc) shareKnowledgeDocument(doc);
    });
  }
  if (mediaPreviewCopyButton) {
    mediaPreviewCopyButton.addEventListener('click', async () => {
      const doc = getKnowledgeDocumentById(activePreviewDocId);
      if (!doc) return;
      const ok = await copyKnowledgeDocument(doc);
      mediaPreviewCopyButton.textContent = ok ? i18n.libraryCopied : i18n.libraryCopyFailed;
      window.setTimeout(() => { mediaPreviewCopyButton.textContent = i18n.libraryCopy; }, 1200);
    });
  }
  if (sessionMenuRenameButton) {
    sessionMenuRenameButton.addEventListener('click', () => {
      const sessionId = activeContextSessionId;
      closeSessionContextMenu();
      if (sessionId) renameSessionById(sessionId);
    });
  }
  if (sessionMenuExportButton) {
    sessionMenuExportButton.addEventListener('click', () => {
      if (activeContextSessionId) exportConversationById(activeContextSessionId);
      closeSessionContextMenu();
    });
  }
  if (sessionMenuDeleteButton) {
    sessionMenuDeleteButton.addEventListener('click', () => {
      if (activeContextSessionId) requestSessionDeletion(activeContextSessionId);
      closeSessionContextMenu();
    });
  }
  if (sessionContextMenu) {
    document.addEventListener('click', (event) => {
      if (sessionContextMenu.classList.contains('is-open') && !sessionContextMenu.contains(event.target)) closeSessionContextMenu();
      if (projectContextMenu?.classList.contains('is-open') && !projectContextMenu.contains(event.target)) closeProjectContextMenu();
      if (sourcesPanel?.classList.contains('ai-sources-panel-open') && !sourcesPanel.contains(event.target) && !event.target.closest('.ai-sources-trigger')) closeSourcesPanel();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeSessionContextMenu();
      if (event.key === 'Escape') closeProjectContextMenu();
      if (event.key === 'Escape') {
        closeLibraryCardMenu();
        closeMediaPreview();
        closeSourcesPanel();
      }
    });
  }
  if (sourcesPanelCloseButton) {
    sourcesPanelCloseButton.addEventListener('click', () => closeSourcesPanel());
  }
  if (sidebarResizeHandle && historyPanel) {
    setHistoryPanelWidth(getStoredHistoryPanelWidth(), false);
    sidebarResizeHandle.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      isSidebarResizing = true;
      sidebarResizeStartX = event.clientX;
      sidebarResizeStartWidth = historyPanel.getBoundingClientRect().width;
      panel?.classList.add('is-sidebar-resizing');
      document.body.classList.add('ai-assistant-sidebar-is-resizing');
      sidebarResizeHandle.setPointerCapture?.(event.pointerId);
    });
    window.addEventListener('pointermove', (event) => {
      if (!isSidebarResizing) return;
      setHistoryPanelWidth(sidebarResizeStartWidth + (event.clientX - sidebarResizeStartX), false);
    });
    window.addEventListener('pointerup', () => {
      if (!isSidebarResizing) return;
      isSidebarResizing = false;
      panel?.classList.remove('is-sidebar-resizing');
      document.body.classList.remove('ai-assistant-sidebar-is-resizing');
      setHistoryPanelWidth(historyPanel.getBoundingClientRect().width, true);
    });
    sidebarResizeHandle.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const delta = event.key === 'ArrowRight' ? 16 : -16;
      setHistoryPanelWidth(historyPanel.getBoundingClientRect().width + delta, true);
    });
  }
  if (historyToggleButton) {
    historyToggleButton.addEventListener('click', () => {
      setHistoryPanelOpen(!panel?.classList.contains('has-history-open'));
    });
    setHistoryPanelOpen(getDefaultHistoryPanelOpen(), false);
  }
  if (stopButton) {
    stopButton.addEventListener('click', () => {
      if (activeAssistantRequestController) activeAssistantRequestController.abort();
    });
    setAssistantRequestRunning(false);
  }
  if (messagesContainer) messagesContainer.addEventListener('scroll', updateScrollBottomButton, { passive: true });
  if (scrollBottomButton) scrollBottomButton.addEventListener('click', () => scrollConversationToBottom('smooth'));

  ensureAssistantFileInput();

  function closeAttachMenu() {
    if (!attachMenu || !attachToggle) return;
    attachMenu.classList.remove('is-open');
    attachToggle.setAttribute('aria-expanded', 'false');
  }

  function toggleAttachMenu() {
    if (!attachMenu || !attachToggle) return;
    const nextOpen = !attachMenu.classList.contains('is-open');
    attachMenu.classList.toggle('is-open', nextOpen);
    attachToggle.setAttribute('aria-expanded', String(nextOpen));
  }

  if (attachToggle) attachToggle.addEventListener('click', () => toggleAttachMenu());

  document.getElementById('ai-assistant-form')?.addEventListener('click', (event) => {
    const removeButton = event.target.closest?.('[data-attachment-remove]');
    if (!removeButton) return;
    event.preventDefault();
    removePendingAttachment(removeButton.dataset.attachmentRemove);
  });

  if (fileInput) {
    if (attachFileButton) {
      attachFileButton.addEventListener('click', () => {
        closeAttachMenu();
        openAssistantFilePicker(false);
      });
    }

    async function processSelectedFiles(files) {
      const existingCount = pendingAttachmentPreviews.length;
      const remainingSlots = Math.max(0, maxLocalFilesPerPrompt - existingCount);
      if (remainingSlots <= 0) {
        addMessage('bot', i18n.fileLimitReached);
        return;
      }
      const selectedFiles = Array.from(files || []);
      const normalizedFiles = selectedFiles.slice(0, remainingSlots);
      if (!normalizedFiles.length) return;
      if (selectedFiles.length > remainingSlots) addMessage('bot', i18n.fileLimitPartial);
      const hasImages = normalizedFiles.some((file) => isImageFile(file));
      const hasPdf = normalizedFiles.some((file) => isPdfFile(file));
      const hasDocx = normalizedFiles.some((file) => isDocxFile(file));
      const hasExcel = normalizedFiles.some((file) => isExcelFile(file));
      let ocrLoadingBubble = null, pdfLoadingBubble = null, docxLoadingBubble = null, excelLoadingBubble = null;
      if (hasImages) ocrLoadingBubble = addMessage('bot', i18n.ocrLoading);
      if (hasPdf) pdfLoadingBubble = addMessage('bot', i18n.pdfLoading);
      if (hasDocx) docxLoadingBubble = addMessage('bot', i18n.docxLoading);
      if (hasExcel) excelLoadingBubble = addMessage('bot', i18n.excelLoading);
      const result = await buildLocalFileContext(normalizedFiles);
      const vision = await buildVisionAttachments(normalizedFiles);
      if (ocrLoadingBubble) ocrLoadingBubble.remove();
      if (pdfLoadingBubble) pdfLoadingBubble.remove();
      if (docxLoadingBubble) docxLoadingBubble.remove();
      if (excelLoadingBubble) excelLoadingBubble.remove();
      pendingFileNames = Array.from(new Set([...pendingFileNames, ...result.readableNames].filter(Boolean))).slice(0, maxLocalFilesPerPrompt);
      pendingFileContextBlocks = mergePendingItems(pendingFileContextBlocks, result.contextBlocks || []);
      pendingUploadMetadata = mergePendingItems(pendingUploadMetadata, result.attachments || []);
      pendingVisionAttachments = mergePendingItems(pendingVisionAttachments, vision.attachments);
      rebuildPendingFileContext();
      const fileByName = new Map(normalizedFiles.map((file) => [file.name, file]));
      const imagePreviews = vision.attachments.map((attachment) => {
        const sourceFile = fileByName.get(attachment.name);
        return {
          id: attachment.id || getFileAttachmentId(sourceFile, 'image'),
          type: 'image',
          kind: 'image',
          name: attachment.name,
          url: attachment.url,
          size: Number(sourceFile?.size || 0) || 0
        };
      });
      const documentPreviews = result.readableNames
        .filter((name) => !vision.readyNames.includes(name))
        .map((name) => {
          const sourceFile = fileByName.get(name);
          return {
            id: getFileAttachmentId(sourceFile, 'file'),
            type: 'file',
            kind: getTelemetryFileKind(sourceFile) || getFileExtension(name) || 'file',
            name,
            size: Number(sourceFile?.size || 0) || 0
          };
        });
      pendingAttachmentPreviews = mergePendingItems(pendingAttachmentPreviews, [...imagePreviews, ...documentPreviews]);
      [...imagePreviews, ...documentPreviews].forEach((preview) => pendingAttachmentFiles.set(preview.name, fileByName.get(preview.name)));
      renderPendingAttachmentPreviews();
      if (hasDocx) {
        assistantLog('debug', 'docx_context_ready', {
          docxFileNames: normalizedFiles.filter((file) => isDocxFile(file)).map((file) => file.name),
          pendingFileContextLength: pendingFileContext.length,
          pendingFileContextPreview: pendingFileContext.slice(0, 300),
          visionAttachmentsCount: pendingVisionAttachments.length
        });
      }
      if (hasPdf) {
        assistantLog('debug', 'pdf_context_ready', {
          pdfFileNames: normalizedFiles.filter((file) => isPdfFile(file)).map((file) => file.name),
          pendingFileContextLength: pendingFileContext.length,
          pendingFileContextPreview: pendingFileContext.slice(0, 300),
          visionAttachmentsCount: pendingVisionAttachments.length
        });
      }
      const imageReadyNameSet = new Set(vision.readyNames);
      const readableDocumentNames = result.readableNames.filter((name) => !imageReadyNameSet.has(name));
      if (readableDocumentNames.length && !pendingAttachmentPreviews.length) addMessage('bot', `${i18n.fileReady} ${readableDocumentNames.join(', ')}`);
      if (vision.failedNames.length) addMessage('bot', `${i18n.imageReadFailed} ${vision.failedNames.join(', ')}`);
      if (result.unsupportedNames.length) addMessage('bot', `${i18n.fileUnsupported} ${result.unsupportedNames.join(', ')}`);
      if (result.failedNames.length) {
        const failedLabel = hasExcel ? i18n.excelReadFailed : (hasDocx ? i18n.docxReadFailed : (hasPdf ? i18n.pdfReadFailed : (hasImages ? i18n.ocrUnavailable : i18n.fileReadFailed)));
        addMessage('bot', `${failedLabel} ${result.failedNames.join(', ')}`);
      }
      if (result.noTextNames?.length) {
        const noTextLabel = hasExcel ? i18n.excelNoText : (hasDocx ? i18n.docxNoText : (hasPdf ? i18n.pdfNoText : i18n.ocrNoText));
        addMessage('bot', `${noTextLabel} ${result.noTextNames.join(', ')}`);
      }
      input.focus();
    }

    fileInput.addEventListener('change', async () => {
      const files = Array.from(fileInput.files || []);
      assistantLog('debug', 'file_picker_change', {
        fileCount: files.length,
        libraryMode: isLibraryImportMode,
        fileNames: files.map((file) => file.name)
      });
      if (!files.length) return;
      if (isLibraryImportMode) {
        isLibraryImportMode = false;
        const targetProjectId = pendingKnowledgeImportProjectId;
        await importFilesToKnowledgeLibrary(files, targetProjectId);
        pendingKnowledgeImportProjectId = null;
        if (targetProjectId) {
          activeProjectTab = 'sources';
          setWorkspaceView('project');
        } else {
          setLibraryViewOpen(true);
        }
        fileInput.value = '';
        return;
      }
      await processSelectedFiles(files);
      fileInput.value = '';
    });

    if (attachDriveButton) {
      attachDriveButton.addEventListener('click', async () => {
        closeAttachMenu();
        if (!isDriveConfigured()) { addMessage('bot', i18n.driveNotConfigured); return; }
        try {
          const docs = await openDrivePicker();
          if (!docs.length) return;
          const remainingSlots = Math.max(0, maxLocalFilesPerPrompt - pendingAttachmentPreviews.length);
          if (remainingSlots <= 0) { addMessage('bot', i18n.fileLimitReached); return; }
          if (docs.length > remainingSlots) addMessage('bot', i18n.fileLimitPartial);
          const files = [], failed = [];
          const token = driveAccessToken || await ensureDriveToken(false);
          for (const doc of docs.slice(0, remainingSlots)) {
            try { files.push(await downloadDriveFile(doc, token)); }
            catch (error) { failed.push(doc?.name || doc?.id || 'file'); }
          }
          if (failed.length) addMessage('bot', `${i18n.driveDownloadFailed} ${failed.join(', ')}`);
          await processSelectedFiles(files);
        } catch (error) {
          const msg = /token|auth|oauth/i.test(String(error?.message || '')) ? i18n.driveAuthFailed : i18n.drivePickerFailed;
          addMessage('bot', msg);
        }
      });
    }
  } else if (attachDriveButton) {
    attachDriveButton.addEventListener('click', () => { closeAttachMenu(); addMessage('bot', i18n.driveNotConfigured); });
  }

  document.addEventListener('click', (event) => {
    if (!attachRoot || !attachMenu?.classList.contains('is-open')) return;
    if (!attachRoot.contains(event.target)) closeAttachMenu();
  });

  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Filet de securite cote client : meme avec la regle anti-LaTeX du prompt
  // backend, un modele peut encore produire $\rightarrow$ ou similaire. On
  // convertit les commandes LaTeX les plus frequentes en texte/Unicode brut
  // avant tout rendu Markdown.
  function stripLatexArtifacts(text) {
    let result = String(text || '');
    const arrowCommands = [
      [/\\(?:rightarrow|to)\b/gi, '→'],
      [/\\Rightarrow\b/gi, '⇒'],
      [/\\leftarrow\b/gi, '←'],
      [/\\Leftarrow\b/gi, '⇐'],
      [/\\leftrightarrow\b/gi, '↔'],
      [/\\cdot\b/gi, '·'],
      [/\\approx\b/gi, '≈'],
      [/\\geq\b/gi, '≥'],
      [/\\leq\b/gi, '≤'],
      [/\\neq\b/gi, '≠'],
      [/\\%/g, '%']
    ];
    arrowCommands.forEach(([pattern, replacement]) => {
      result = result.replace(pattern, replacement);
    });
    // $...$ ou \(...\) autour d'un contenu déjà converti (ou court) : retire
    // les délimiteurs sans toucher au $ légitime (prix, montants) — on ne
    // cible que les cas où l'intérieur ne contient ni chiffre ni espace+chiffre
    // typique d'un prix, pour rester prudent.
    result = result.replace(/\\\(([^()]{1,80})\\\)/g, '$1');
    result = result.replace(/\$([→⇒←⇐↔·≈≥≤≠][^$]{0,40})\$/g, '$1');
    return result;
  }

  function normalizeAssistantMarkdown(markdown) {
    const lines = stripLatexArtifacts(markdown).replace(/\r\n?/g, '\n').split('\n');
    let inCodeBlock = false;
    let topLevelOrderedIndex = 1;
    return lines.map((line) => {
      const trimmed = line.trim();
      if (/^```/.test(trimmed)) {
        inCodeBlock = !inCodeBlock;
        return line;
      }
      if (inCodeBlock || trimmed.startsWith('|')) return line;
      const ordered = line.match(/^(\s*)(\d+)([.)])\s+(.+)$/);
      if (!ordered || ordered[1]) return line;
      const normalized = `${topLevelOrderedIndex}${ordered[3]} ${ordered[4]}`;
      topLevelOrderedIndex += 1;
      return normalized;
    }).join('\n');
  }


  function isMarkdownTableLine(line) {
    const trimmed = String(line || '').trim();
    return trimmed.startsWith('|') && (trimmed.match(/\|/g) || []).length >= 2;
  }

  function ensureMarkdownTableBoundary(row) {
    let value = String(row || '').trim();
    if (!value.startsWith('|')) value = `| ${value}`;
    if (!value.endsWith('|')) value = `${value} |`;
    return value;
  }

  function isMarkdownTableSeparator(line) {
    const trimmed = ensureMarkdownTableBoundary(line);
    if (!isMarkdownTableLine(trimmed)) return false;
    const cells = parseMarkdownTableCells(trimmed);
    return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
  }

  function parseMarkdownTableCells(row) {
    const normalized = ensureMarkdownTableBoundary(row);
    return normalized
      .split('|')
      .slice(1, -1)
      .map((cell) => cell.trim());
  }

  function normalizeMarkdownTableBlock(rows) {
    const sourceRows = Array.isArray(rows)
      ? rows.map((row) => ensureMarkdownTableBoundary(row)).filter(isMarkdownTableLine)
      : [];
    if (sourceRows.length < 2) return null;

    const hasSeparator = isMarkdownTableSeparator(sourceRows[1]);
    const dataRows = sourceRows.filter((row, index) => !(index === 1 && hasSeparator));
    if (dataRows.length < 2) return null;

    const parsedRows = dataRows.map(parseMarkdownTableCells);
    const columnCount = parsedRows[0]?.length || 0;
    if (columnCount < 2) return null;

    // Une cellule de donnees contenant un "|" litteral (ex: "Oui | Non selon
    // la region", une plage horaire, une condition...) fait deborder la
    // ligne au-dela de columnCount. On RECOLLE ce surplus dans la DERNIERE
    // colonne de la meme ligne plutot que de l'evacuer comme paragraphe
    // separe : sinon le texte se retrouve detache de sa ligne/colonne,
    // "flottant" sous le tableau — symptome du texte "pas dans la bonne case".
    const repairedRows = parsedRows
      .filter((row, index) => index === 0 || row.some((cell) => cell && !/^[-–—]+$/.test(cell)))
      .map((row) => {
        if (row.length === columnCount) return row;
        if (row.length > columnCount) {
          const tableCells = row.slice(0, columnCount - 1);
          const mergedLastCell = row.slice(columnCount - 1).join(' / ').trim();
          return [...tableCells, mergedLastCell];
        }
        return [...row, ...Array(columnCount - row.length).fill('')];
      });

    const validRows = repairedRows.filter((row) => row.length === columnCount);
    // trailingParagraphs n'a plus de producteur (le surplus est desormais
    // toujours recolle dans la derniere colonne) — le champ est conserve
    // vide pour ne pas casser les appelants existants qui le lisent.
    return validRows.length >= 2 ? { rows: validRows, trailingParagraphs: [] } : null;
  }

  function normalizeMarkdownTableRows(rows) {
    const block = normalizeMarkdownTableBlock(rows);
    return block ? block.rows : null;
  }

  function repairMarkdownTablesInText(markdown) {
    const lines = String(markdown || '').replace(/\r\n?/g, '\n').split('\n');
    const output = [];
    let tableBuffer = [];
    let inCodeBlock = false;

    function flushTableBuffer() {
      if (!tableBuffer.length) return;
      const block = normalizeMarkdownTableBlock(tableBuffer);
      if (!block) {
        output.push(...tableBuffer);
        tableBuffer = [];
        return;
      }
      const tableLines = block.rows.map((cells, index) => {
        if (index === 1 && cells.every((cell) => /^:?-{3,}:?$/.test(cell))) return null;
        return `| ${cells.join(' | ')} |`;
      }).filter(Boolean);
      if (tableLines.length >= 1) {
        const columnCount = block.rows[0].length;
        output.push(tableLines[0]);
        output.push(`| ${Array(columnCount).fill('---').join(' | ')} |`);
        output.push(...tableLines.slice(1));
      }
      if (block.trailingParagraphs.length) {
        output.push('');
        output.push(...block.trailingParagraphs);
      }
      tableBuffer = [];
    }

    lines.forEach((line) => {
      const trimmed = String(line || '').trim();
      if (/^```/.test(trimmed)) {
        flushTableBuffer();
        inCodeBlock = !inCodeBlock;
        output.push(line);
        return;
      }
      if (!inCodeBlock && isMarkdownTableLine(trimmed)) {
        tableBuffer.push(trimmed);
        return;
      }
      flushTableBuffer();
      output.push(line);
    });
    flushTableBuffer();
    return output.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  function renderInvalidMarkdownTableRowsAsParagraphs(rows, renderCell = (value) => value) {
    return (Array.isArray(rows) ? rows : [])
      .map((row) => parseMarkdownTableCells(row).filter(Boolean).join(' — '))
      .filter(Boolean)
      .map((line) => `<p>${renderCell(line)}</p>`)
      .join('');
  }

  function splitInlineMarkdownTableLines(markdown) {
    return String(markdown || '').replace(/\r\n?/g, '\n').split('\n').flatMap((line) => {
      const raw = String(line || '');
      const trimmed = raw.trim();
      if (!trimmed || isMarkdownTableLine(trimmed)) return [raw];

      const firstPipe = raw.indexOf('|');
      const lastPipe = raw.lastIndexOf('|');
      if (firstPipe <= 0 || lastPipe <= firstPipe) return [raw];

      const possibleTable = raw.slice(firstPipe).trim();
      if (!isMarkdownTableLine(possibleTable)) return [raw];
      if (parseMarkdownTableCells(possibleTable).length < 2) return [raw];

      const prefix = raw.slice(0, firstPipe).trim();
      return prefix ? [prefix, possibleTable] : [possibleTable];
    }).join('\n');
  }

  // Mots qui démarrent presque toujours une nouvelle phrase/clause (FR/EN), utilisés
  // pour détecter un titre Markdown collé à du texte de paragraphe sur la même ligne.
  const MARKDOWN_HEADING_SENTENCE_STARTERS = new Set([
    'le', 'la', 'les', 'un', 'une', 'ce', 'cette', 'ces', 'il', 'elle', 'ils', 'elles',
    'on', 'nous', 'vous', 'cela', 'ça', 'voici', 'voilà', 'ainsi', 'enfin', 'cependant',
    'the', 'this', 'that', 'these', 'those', 'it', 'we', 'you', 'they', 'here', 'there'
  ]);

  // Normalise un texte brut avant rendu Markdown pour qu'une réponse "collée" par
  // le modèle (titres ### en plein milieu d'une ligne, séparateurs ---, tableaux
  // dont les lignes de données ne commencent pas par "|" et sans ligne de
  // séparation) ressorte aérée et correctement structurée, façon ChatGPT/Claude.
  function normalizeMarkdownBeforeRender(rawText) {
    // ── Phase 1 : on "explose" les segments collés sur une même ligne (hors code).
    // Un titre Markdown (## …) ou un séparateur --- collé au milieu d'une ligne
    // reçoit un vrai saut de ligne devant lui.
    const srcLines = String(rawText || '').replace(/\r\n?/g, '\n').split('\n');
    const exploded = [];
    let inCodePre = false;
    for (const line of srcLines) {
      const t = line.trim();
      if (/^```/.test(t)) { inCodePre = !inCodePre; exploded.push(line); continue; }
      if (inCodePre) { exploded.push(line); continue; }
      let work = line;
      // Sections numérotées collées : "… texte. 2. Titre" -> chaque "N. Titre"
      // démarre sa propre ligne (hors lignes de tableau).
      if (!work.trim().startsWith('|')) {
        work = work.replace(/([.!?:)\]])[ \t]+(\d{1,2}\.[ \t]+(?=[A-ZÀ-Þ]))/g, '$1\n\n$2');
      }
      work
        // "… --- ### Titre" : retire le séparateur collé et saute une ligne.
        .replace(/\s*(?:-{3,}|\*{3,}|_{3,})\s+(?=#{1,6}\s)/g, '\n')
        // "texte ### Titre" collé : saut de ligne juste avant le marqueur de titre.
        .replace(/(\S)[ \t]+(#{1,6}[ \t]+(?=\S))/g, '$1\n$2')
        .split('\n')
        .forEach((sub) => exploded.push(sub));
    }

    // ── Phase 2 : aération autour des titres + séparation titre/prose ou titre/tableau.
    const output = [];
    let inCodeBlock = false;
    const pushBlankIfNeeded = () => { if (output.length && output[output.length - 1] !== '') output.push(''); };

    for (let raw of exploded) {
      const trimmed = raw.trim();
      if (/^```/.test(trimmed)) { inCodeBlock = !inCodeBlock; output.push(raw); continue; }
      if (inCodeBlock || trimmed.startsWith('|')) { output.push(raw); continue; }

      let glueMatch = raw.match(/^(.*[.!?:])\s+(?:(?:-{3,}|\*{3,}|_{3,})\s+)?(#{1,6}\s+\S.*)$/);
      if (!glueMatch) glueMatch = raw.match(/^(.*\S)\s+(?:-{3,}|\*{3,}|_{3,})\s+(#{1,6}\s+\S.*)$/);
      if (glueMatch) {
        const before = glueMatch[1].replace(/\s*(?:-{3,}|\*{3,}|_{3,})\s*$/, '').trim();
        if (before) { output.push(before); output.push(''); }
        raw = glueMatch[2];
      }

      const headingMatch = raw.trim().match(/^(#{1,6})\s+(.+)$/);
      if (headingMatch) {
        const hashes = headingMatch[1];
        let rest = headingMatch[2];

        // Tableau collé à un titre : "## Titre | col | col" -> titre + ligne tableau.
        let tablePart = '';
        const pipeIndex = rest.indexOf('|');
        if (pipeIndex > 0 && (rest.match(/\|/g) || []).length >= 2) {
          tablePart = rest.slice(pipeIndex).trim();
          rest = rest.slice(0, pipeIndex).trim();
        }

        // Prose collée au titre : on ne coupe que sur un démarreur de phrase capitalisé.
        let bodyWords = [];
        if (!tablePart) {
          const words = rest.split(/\s+/);
          let splitIndex = -1;
          for (let i = 1; i < words.length; i += 1) {
            if (MARKDOWN_HEADING_SENTENCE_STARTERS.has(words[i].toLowerCase()) && /^[A-ZÀ-Þ]/.test(words[i])) { splitIndex = i; break; }
          }
          if (splitIndex > 0) { bodyWords = words.slice(splitIndex); rest = words.slice(0, splitIndex).join(' '); }
        }

        pushBlankIfNeeded();
        output.push(`${hashes} ${rest}`);
        output.push('');
        if (tablePart) output.push(tablePart);
        else if (bodyWords.length) { output.push(bodyWords.join(' ')); output.push(''); }
        continue;
      }

      // Séparateur horizontal isolé en fin de ligne de prose : on le retire.
      raw = raw.replace(/\s*(?:-{3,}|\*{3,}|_{3,})\s*$/, '');
      output.push(raw);
    }

    // ── Phase 3 : enveloppe les blocs de lignes "à tuyaux" en vrais tableaux
    // Markdown (ajoute bordures et ligne de séparation), même quand le modèle
    // n'a mis ni "|" de début ni ligne |---|.
    const isPipeRow = (line) => {
      const t = String(line || '').trim();
      if (!t || /^```/.test(t) || /^#{1,6}\s/.test(t) || t.startsWith('>')) return false;
      return (t.match(/\|/g) || []).length >= 2;
    };
    const finalLines = [];
    let buffer = [];
    let inCodeFinal = false;
    const flushTable = () => {
      if (!buffer.length) return;
      if (buffer.length < 2) { finalLines.push(...buffer); buffer = []; return; }
      const block = normalizeMarkdownTableBlock(buffer);
      if (!block) { finalLines.push(...buffer); buffer = []; return; }
      const colCount = block.rows[0].length;
      if (finalLines.length && finalLines[finalLines.length - 1] !== '') finalLines.push('');
      finalLines.push(`| ${block.rows[0].join(' | ')} |`);
      finalLines.push(`| ${Array(colCount).fill('---').join(' | ')} |`);
      block.rows.slice(1).forEach((cells) => finalLines.push(`| ${cells.join(' | ')} |`));
      if (block.trailingParagraphs.length) { finalLines.push(''); finalLines.push(...block.trailingParagraphs); }
      finalLines.push('');
      buffer = [];
    };
    for (const line of output) {
      const t = line.trim();
      if (/^```/.test(t)) { flushTable(); inCodeFinal = !inCodeFinal; finalLines.push(line); continue; }
      if (!inCodeFinal && isPipeRow(line)) {
        // Une légende collée au tableau ("**Titre** | Col A | Col B |", sans
        // saut de ligne ni "|" de tête) contient elle aussi >= 2 "|" et
        // matchait isPipeRow : elle finissait comme fausse 1ere cellule du
        // tableau, décalant durablement toutes les colonnes. On détache le
        // texte AVANT la première "|" (la légende) si ce qui suit cette barre
        // est lui-même un vrai début de ligne de tableau (>= 2 cellules).
        if (!t.startsWith('|')) {
          const firstPipe = t.indexOf('|');
          const prefix = t.slice(0, firstPipe).trim();
          const candidateTableLine = t.slice(firstPipe).trim();
          if (prefix && isMarkdownTableLine(candidateTableLine) && parseMarkdownTableCells(candidateTableLine).length >= 2) {
            flushTable();
            if (finalLines.length && finalLines[finalLines.length - 1] !== '') finalLines.push('');
            finalLines.push(prefix);
            finalLines.push('');
            buffer.push(candidateTableLine);
            continue;
          }
        }
        buffer.push(t);
        continue;
      }
      flushTable();
      finalLines.push(line);
    }
    flushTable();

    const normalized = finalLines.join('\n').replace(/\n{3,}/g, '\n\n');
    // Applique aussi la normalisation des listes compactes après les autres traitements
    return normalizeMarkdownLists(normalized);
  }

  // ─── NORMALISATION DES LISTES COMPACTES ────────────────────────────────────
  // Corrige les listes compactes collées (ex: "Voici: 1. **A**: détail. 2. **B**").
  // Préserve blocs de code, tableaux, nombres décimaux, versions et dates.
  function normalizeMarkdownLists(rawText) {
    const lines = String(rawText || '').replace(/\r\n?/g, '\n').split('\n');
    const result = [];
    let inCodeBlock = false;

    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      const trimmed = line.trim();

      // Détecte et bascule les blocs de code
      if (/^```/.test(trimmed)) {
        inCodeBlock = !inCodeBlock;
        result.push(line);
        continue;
      }

      // Lignes dans les blocs de code : préservées telles quelles
      if (inCodeBlock || trimmed.startsWith('|')) {
        result.push(line);
        continue;
      }

      // La ligne contient-elle une liste compacte après un deux-points ou du texte ?
      // Patterns à détecter :
      // - "texte: 1. item. 2. item"
      // - "texte: - item. - item"
      // Mais pas :
      // - "1.23" (nombre décimal)
      // - "v1.2.3" (version)
      // - "2025-01-15" (date)
      // - "13:45" (heure)

      let processed = line;

      // Ajoute une ligne vide AVANT une liste numérotée collée après un deux-points ou texte
      processed = processed.replace(
        /([.!?:])\s+(?=\d+[.)]\s+[\w*[\-])/g,
        (match, punct) => {
          const beforeMatch = processed.substring(0, processed.indexOf(match));
          if (/\d$/.test(beforeMatch)) return match;
          return `${punct}\n\n`;
        }
      );

      // Ajoute une ligne vide AVANT une liste à puces collée après un deux-points ou texte
      processed = processed.replace(
        /([.!?:])\s+(?=-\s+)/g,
        (match, punct) => {
          const beforeMatch = processed.substring(0, processed.indexOf(match));
          if (/\d$/.test(beforeMatch)) return match;
          return `${punct}\n\n`;
        }
      );

      // Divise les items de liste compacte numérotés :
      // "1. item. 2. item" -> "1. item.\n2. item"
      processed = processed.replace(
        /(\d+[.)]\s+[^\n]*?)\.\s+(?=\d+[.)]\s)/g,
        (match, beforeNum) => {
          const lastChar = beforeNum.trim().charAt(beforeNum.trim().length - 1);
          if (/\d/.test(lastChar)) return match;
          return `${beforeNum}.\n`;
        }
      );

      // Divise les items de liste à puces compactes :
      // "- item. - item" -> "- item.\n- item"
      processed = processed.replace(
        /(-\s+[^\n]*?)\.\s+(?=-\s)/g,
        '$1.\n'
      );

      // Ajoute une ligne vide APRÈS une liste compacte (avant la suite du texte)
      // si une ligne de liste n'est pas suivie d'une autre ligne de liste
      if (/^\s*(\d+[.)]\s+|-\s+)/.test(processed)) {
        const nextLine = i + 1 < lines.length ? lines[i + 1].trim() : '';
        // Si la ligne suivante n'est pas une liste, ajouter une ligne vide après cette liste
        if (nextLine && !/^\s*(\d+[.)]\s+|-\s+|#{1,6}\s)/.test(nextLine) && nextLine !== '') {
          // Mais seulement à la fin de tous les items consécutifs
          const isLastListItem = !(/^\s*(\d+[.)]\s+|-\s+)/.test(nextLine));
          if (isLastListItem) {
            result.push(processed);
            result.push('');
            continue;
          }
        }
      }

      result.push(processed);
    }

    return result.join('\n').replace(/\n{3,}/g, '\n\n');
  }

  // ─── FONCTION DE RENDU MARKDOWN AMÉLIORÉE ───────────────────────────────────
  function formatBotMessageHtml(rawText) {
    const codeBlocks = [];

    function stashCodeBlock(_, lang, code) {
      const language = String(lang || '').trim().toLowerCase().replace(/[^a-z0-9+#.-]/g, '');
      const highlighted = highlightCodeForAst(code, language);
      const label = language || 'code';
      codeBlocks.push(
        `<figure class="ai-assistant-code-block">
          <figcaption>${escapeHtml(label)}</figcaption>
          <pre><code class="language-${escapeHtml(language || 'plain')}">${highlighted}</code></pre>
        </figure>`
      );
      return `__AI_CODE_BLOCK_${codeBlocks.length - 1}__`;
    }

    function restoreCodeBlocks(html) {
      return html.replace(/__AI_CODE_BLOCK_(\d+)__/g, (_, idx) => codeBlocks[Number(idx)] || '');
    }

    function linkifyLine(text) {
      const preservedAnchors = [];
      // /profile.html#usage (chemin relatif, sans http/https) doit aussi
      // devenir un lien : les moteurs de repli (formatBotMessageHtml/AST)
      // ne matchaient que les URL absolues, contrairement a marked (moteur
      // principal, charge depuis un CDN) qui gere tous les liens Markdown.
      // Resultat avant ce correctif : le lien "[Utilisation IA](/profile...)"
      // du message de limite horaire ne s'affichait que lorsque marked avait
      // fini de charger a temps - sinon le repli l'affichait tel quel, sans
      // le rendre cliquable.
      let output = text.replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)/g, (_, label, url) => {
        const anchor = `<a class="ai-assistant-inline-link" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
        preservedAnchors.push(anchor);
        return `__AI_LINK_${preservedAnchors.length - 1}__`;
      });
      output = output.replace(/(https?:\/\/[^\s<]+)/g, (url) => {
        const cleanUrl = url.replace(/[),.;!?]+$/, '');
        const trailing = url.slice(cleanUrl.length);
        return `<a class="ai-assistant-inline-link" href="${cleanUrl}" target="_blank" rel="noopener noreferrer">${cleanUrl}</a>${trailing}`;
      });
      output = output.replace(/\[(\d{1,2})\]/g, '<sup class="ai-assistant-citation">[$1]</sup>');
      output = output.replace(/__AI_LINK_(\d+)__/g, (_, idx) => preservedAnchors[Number(idx)] || '');
      return output;
    }

    // rawText est deja passe par normalizeAssistantMarkdown() chez tous les
    // appelants (addMessage, addStreamingBotMessage, normalizeDocumentExportSource) :
    // un second appel ici etait redondant (idempotent mais inutile).
    const preparedText = splitInlineMarkdownTableLines(normalizeMarkdownBeforeRender(rawText));
    const withCodeBlocks = preparedText.replace(/```([a-zA-Z0-9+#.-]*)\n([\s\S]*?)```/g, stashCodeBlock);
    const safe = escapeHtml(withCodeBlocks)
      .replace(/\r/g, '')
      .replace(/&lt;br\s*\/?&gt;/gi, '\n')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/(\p{Extended_Pictographic}(?:\uFE0F|\uFE0E)?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\uFE0E)?)*)/gu, '<span class="ai-assistant-emoji">$1</span>');

    const normalizedBullets = splitInlineBulletRuns(safe);
    const lines = normalizedBullets.split('\n').map((line) => line.trim());

    let html = '';
    let inList = false;
    let inOrderedList = false;
    let orderedListIndex = 1;
    let tableBuffer = [];
    let pendingBlankLine = false;

    function flushLists() {
      if (inList) { html += '</ul>'; inList = false; }
      if (inOrderedList) { html += '</ol>'; inOrderedList = false; }
    }

    function appendToLastListItem(text) {
      html = html.replace(/<\/li>$/, `<p class="ai-assistant-list-detail">${linkifyLine(text)}</p></li>`);
    }

    function flushTable() {
      if (!tableBuffer.length) return;
      const block = normalizeMarkdownTableBlock(tableBuffer);
      if (!block) {
        html += renderInvalidMarkdownTableRowsAsParagraphs(tableBuffer, linkifyLine);
        tableBuffer = [];
        return;
      }
      const columnCount = block.rows[0]?.length || 0;
      const columnClass = `ai-assistant-table--cols-${Math.min(Math.max(columnCount, 1), 10)}`;
      const wideClass = columnCount >= 5 ? ' ai-assistant-table--wide' : '';
      html += `<div class="ai-assistant-table-wrap${wideClass}" data-columns="${columnCount}"><table class="ai-assistant-table ${columnClass}">`;
      block.rows.forEach((cells, idx) => {
        const tag = idx === 0 ? 'th' : 'td';
        html += '<tr>' + cells.map((cell) => `<${tag}>${linkifyLine(cell)}</${tag}>`).join('') + '</tr>';
      });
      html += '</table></div>';
      if (block.trailingParagraphs.length) {
        html += block.trailingParagraphs.map((line) => `<p>${linkifyLine(line)}</p>`).join('');
      }
      tableBuffer = [];
    }

    for (const line of lines) {
      // Tableau Markdown
      if (isMarkdownTableLine(line)) {
        flushLists();
        orderedListIndex = 1;
        tableBuffer.push(line);
        continue;
      }
      if (tableBuffer.length) flushTable();

      // Ligne vide
      if (!line) {
        pendingBlankLine = true;
        continue;
      }

      // Séparateurs Markdown: on les masque pour éviter les tirets visibles.
      if (/^[-*_]{3,}$/.test(line)) {
        pendingBlankLine = false;
        continue;
      }

      // Titres ## ###
      const headerMatch = line.match(/^(#{1,6})\s*(.+)$/);
      if (headerMatch) {
        flushLists();
        orderedListIndex = 1;
        pendingBlankLine = false;
        const level = Math.min(Math.max(headerMatch[1].length, 1), 6);
        const headingText = headerMatch[2].replace(/^#+\s*/, '').trim();
        html += `<h${level} class="ai-assistant-heading ai-assistant-heading--h${level}">${linkifyLine(headingText)}</h${level}>`;
        continue;
      }

      if (line.startsWith('&gt; ')) {
        flushLists();
        orderedListIndex = 1;
        pendingBlankLine = false;
        html += `<blockquote>${linkifyLine(line.slice(5).trim())}</blockquote>`;
        continue;
      }

      // Liste à puces
      if (line.startsWith('- ') || line.startsWith('* ')) {
        if (inOrderedList) { html += '</ol>'; inOrderedList = false; }
        orderedListIndex = 1;
        if (!inList) { html += '<ul>'; inList = true; }
        html += `<li>${linkifyLine(line.slice(2).trim())}</li>`;
        pendingBlankLine = false;
        continue;
      }

      // Liste numérotée
      const orderedMatch = line.match(/^\d+[.)]\s+(.+)$/);
      if (orderedMatch) {
        if (inList) { html += '</ul>'; inList = false; }
        const markerIndex = Number(line.match(/^(\d+)/)?.[1] || orderedListIndex);
        if (!inOrderedList) {
          html += markerIndex > 1 ? `<ol start="${markerIndex}">` : '<ol>';
          inOrderedList = true;
        }
        html += `<li>${linkifyLine(orderedMatch[1])}</li>`;
        orderedListIndex = markerIndex + 1;
        pendingBlankLine = false;
        continue;
      }

      if ((inList || inOrderedList) && !pendingBlankLine) {
        appendToLastListItem(line);
        continue;
      }

      flushLists();
      orderedListIndex = 1;
      pendingBlankLine = false;
      html += `<p>${linkifyLine(line)}</p>`;
    }

    if (tableBuffer.length) flushTable();
    if (inList) html += '</ul>';
    if (inOrderedList) html += '</ol>';

    return restoreCodeBlocks(html || `<p>${safe}</p>`);
  }
  // ─────────────────────────────────────────────────────────────────────────────

  // ═══════════════════════════════════════════════════════════════════════
  // Markdown AST — Phase 1 (incrementale, additive, aucun point d'appel
  // existant modifie)
  //
  // Objectif final : un seul arbre de blocs structures (parseMarkdownToBlocks)
  // consomme par TOUS les renderers (chat HTML, export HTML, export PDF,
  // export DOCX), pour garantir un rendu strictement identique quel que soit
  // le format. Aujourd'hui, formatBotMessageHtml() (ci-dessus) reste la seule
  // fonction realmente utilisee partout dans l'app — RAG, citations,
  // streaming, exports et panneaux de sources continuent de fonctionner
  // exactement comme avant. Cette AST est construite et verifiee EN
  // PARALLELE (cf. selfTestMarkdownAst plus bas), pas encore branchee : elle
  // deviendra la source de verite unique dans une phase suivante, une fois
  // sa stricte equivalence confirmee en production sur formatBotMessageHtml.
  // Les exports PDF/DOCX (qui re-parsent aujourd'hui le markdown chacun de
  // leur cote, cf. normalizeDocumentExportSource + downloadPdfDocument +
  // buildDocxDocumentXml) migreront vers parseMarkdownToBlocks() dans une
  // phase ulterieure, une fois la Phase 1 validee — aucun changement n'y est
  // fait ici.
  // ═══════════════════════════════════════════════════════════════════════

  // Copie exacte de linkifyLine() (interne a formatBotMessageHtml) : dupliquee
  // ici plutot que partagee pour ne RIEN modifier dans formatBotMessageHtml.
  function linkifyLineForAst(text) {
    const preservedAnchors = [];
    // Voir le commentaire equivalent dans linkifyLine() : accepte aussi les
    // liens relatifs (/profile.html#usage), pas seulement http(s)://.
    let output = String(text || '').replace(/\[([^\]]+)\]\(((?:https?:\/\/|\/)[^\s)]+)\)/g, (_, label, url) => {
      const anchor = `<a class="ai-assistant-inline-link" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
      preservedAnchors.push(anchor);
      return `__AI_LINK_${preservedAnchors.length - 1}__`;
    });
    output = output.replace(/(https?:\/\/[^\s<]+)/g, (url) => {
      const cleanUrl = url.replace(/[),.;!?]+$/, '');
      const trailing = url.slice(cleanUrl.length);
      return `<a class="ai-assistant-inline-link" href="${cleanUrl}" target="_blank" rel="noopener noreferrer">${cleanUrl}</a>${trailing}`;
    });
    output = output.replace(/\[(\d{1,2})\]/g, '<sup class="ai-assistant-citation">[$1]</sup>');
    output = output.replace(/__AI_LINK_(\d+)__/g, (_, idx) => preservedAnchors[Number(idx)] || '');
    return output;
  }

  // Coloration partagee par tous les moteurs de rendu (scripts/code-highlight.js, charge par chat.html).
  function highlightCodeForAst(code, language) {
    return window.DBSCode?.highlight(code, language) ?? escapeHtml(String(code || '').replace(/\n$/, ''));
  }

  // Equivalent du traitement inline applique globalement dans
  // formatBotMessageHtml (escapeHtml + **gras** + *italique* + `code` +
  // emoji), mais applique bloc par bloc puisque l'AST garde le markdown brut
  // par bloc. Les regex utilisees ne franchissent jamais un saut de ligne
  // (pas de flag /s), donc appliquer ce traitement par fragment plutot que
  // sur le texte entier produit un resultat strictement identique.
  function renderInlineMarkdownToHtml(text) {
    const escaped = escapeHtml(String(text || ''))
      .replace(/&lt;br\s*\/?&gt;/gi, '\n')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/(\p{Extended_Pictographic}(?:️|︎)?(?:‍\p{Extended_Pictographic}(?:️|︎)?)*)/gu, '<span class="ai-assistant-emoji">$1</span>');
    return linkifyLineForAst(escaped);
  }

  // Extrait les blocs ```lang\n...\n``` du texte AVANT le decoupage en
  // lignes (identique a stashCodeBlock dans formatBotMessageHtml), pour que
  // le contenu d'un bloc de code ne soit jamais interprete comme du markdown
  // de structure (titres, listes, tableaux).
  function extractCodeBlocksAsNodes(text) {
    const nodes = [];
    const withPlaceholders = String(text || '').replace(/```([a-zA-Z0-9+#.-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      nodes.push({
        type: 'code',
        lang: String(lang || '').trim().toLowerCase().replace(/[^a-z0-9+#.-]/g, ''),
        code: String(code || '').replace(/\n$/, '')
      });
      return `AI_AST_CODE_${nodes.length - 1}`;
    });
    return { withPlaceholders, nodes };
  }

  /**
   * Construit un AST de blocs a partir d'un texte markdown brut, en
   * reproduisant EXACTEMENT l'algorithme ligne-par-ligne de
   * formatBotMessageHtml (memes regles : titres, listes, tableaux,
   * citations, blocs de code, paragraphes), mais sans jamais convertir en
   * HTML : chaque bloc garde son texte markdown brut, a interpreter par le
   * renderer cible (HTML/PDF/DOCX/Markdown).
   *
   * Types de blocs : 'code' {lang, code}, 'heading' {level, text},
   * 'blockquote' {text}, 'list' {ordered, start, items:[{text, details:[]}]},
   * 'table' {rows, trailingParagraphs}, 'invalid_table' {rawRows},
   * 'paragraph' {text}. Les separateurs horizontaux (---) sont ignores, a
   * l'identique de formatBotMessageHtml qui ne les affiche jamais.
   */
  // Certains modeles listent plusieurs items sur UNE seule ligne
  // ("- item1 - item2 - item3") : on redecoupe alors sur " - ". Mais la regle
  // ne doit s'appliquer QU'AUX lignes deja reconnues comme puce. Appliquee a
  // tout le texte, elle cassait n'importe quel tiret legitime : le nom de
  // document "Guide SAFE - Algorithme.pdf" se retrouvait scinde en paragraphe
  // "Guide SAFE" + puce "Algorithme.pdf" dans les exports. Le marqueur de tete
  // (et son indentation, pour les listes imbriquees) est preserve tel quel.
  function splitInlineBulletRuns(text) {
    return String(text || '')
      .split('\n')
      .map((line) => {
        const bullet = line.match(/^(\s*[-*]\s+)([\s\S]*)$/);
        if (!bullet) return line;
        return `${bullet[1]}${bullet[2].replace(/\s+-\s+/g, '\n- ')}`;
      })
      .join('\n');
  }

  function parseMarkdownToBlocks(rawText) {
    const prepared = splitInlineMarkdownTableLines(normalizeMarkdownBeforeRender(rawText));
    const { withPlaceholders, nodes: codeNodes } = extractCodeBlocksAsNodes(prepared);
    const normalizedBullets = splitInlineBulletRuns(withPlaceholders);
    const lines = normalizedBullets.split('\n').map((line) => line.trim());

    const blocks = [];
    let inUl = false;
    let inOl = false;
    let orderedListIndex = 1;
    let tableBuffer = [];
    let pendingBlankLine = false;

    const lastBlock = () => blocks[blocks.length - 1];

    function flushTable() {
      if (!tableBuffer.length) return;
      const block = normalizeMarkdownTableBlock(tableBuffer);
      if (!block) {
        blocks.push({ type: 'invalid_table', rawRows: tableBuffer.slice() });
      } else {
        blocks.push({ type: 'table', rows: block.rows, trailingParagraphs: block.trailingParagraphs });
      }
      tableBuffer = [];
    }

    for (const line of lines) {
      const codeMatch = line.match(/^AI_AST_CODE_(\d+)$/);
      if (codeMatch) {
        if (tableBuffer.length) flushTable();
        inUl = false; inOl = false;
        orderedListIndex = 1;
        pendingBlankLine = false;
        blocks.push(codeNodes[Number(codeMatch[1])]);
        continue;
      }

      if (isMarkdownTableLine(line)) {
        inUl = false; inOl = false;
        orderedListIndex = 1;
        tableBuffer.push(line);
        continue;
      }
      if (tableBuffer.length) flushTable();

      if (!line) { pendingBlankLine = true; continue; }

      if (/^[-*_]{3,}$/.test(line)) { pendingBlankLine = false; continue; }

      const headerMatch = line.match(/^(#{1,6})\s*(.+)$/);
      if (headerMatch) {
        inUl = false; inOl = false;
        orderedListIndex = 1;
        pendingBlankLine = false;
        const level = Math.min(Math.max(headerMatch[1].length, 1), 6);
        blocks.push({ type: 'heading', level, text: headerMatch[2].replace(/^#+\s*/, '').trim() });
        continue;
      }

      if (line.startsWith('> ')) {
        inUl = false; inOl = false;
        orderedListIndex = 1;
        pendingBlankLine = false;
        blocks.push({ type: 'blockquote', text: line.slice(2).trim() });
        continue;
      }

      if (line.startsWith('- ') || line.startsWith('* ')) {
        inOl = false;
        orderedListIndex = 1;
        if (!inUl) { blocks.push({ type: 'list', ordered: false, start: 1, items: [] }); inUl = true; }
        lastBlock().items.push({ text: line.slice(2).trim(), details: [] });
        pendingBlankLine = false;
        continue;
      }

      const orderedMatch = line.match(/^\d+[.)]\s+(.+)$/);
      if (orderedMatch) {
        inUl = false;
        const markerIndex = Number(line.match(/^(\d+)/)?.[1] || orderedListIndex);
        if (!inOl) { blocks.push({ type: 'list', ordered: true, start: markerIndex, items: [] }); inOl = true; }
        lastBlock().items.push({ text: orderedMatch[1], details: [] });
        orderedListIndex = markerIndex + 1;
        pendingBlankLine = false;
        continue;
      }

      if ((inUl || inOl) && !pendingBlankLine) {
        const list = lastBlock();
        if (list && list.type === 'list') {
          const item = list.items[list.items.length - 1];
          if (item) item.details.push(line);
        }
        continue;
      }

      inUl = false; inOl = false;
      orderedListIndex = 1;
      pendingBlankLine = false;
      blocks.push({ type: 'paragraph', text: line });
    }

    if (tableBuffer.length) flushTable();

    // Cas degenere (texte vide ou uniquement des lignes blanches) : aucun
    // bloc structure n'est produit par la boucle ci-dessus (chaque ligne
    // vide ne fait que positionner pendingBlankLine). formatBotMessageHtml
    // retombe alors sur `<p>${safe}</p>` ou `safe` est le texte prepare
    // AVANT le trim/decoupage par ligne — reproduit ici a l'identique via un
    // bloc 'paragraph' portant ce texte non-trimme.
    if (!blocks.length) {
      blocks.push({ type: 'paragraph', text: normalizedBullets, rawFallback: true });
    }
    return blocks;
  }

  /**
   * Rendu HTML d'un AST de blocs — doit produire un HTML strictement
   * identique a formatBotMessageHtml() pour le meme texte source (verifie
   * par selfTestMarkdownAst ci-dessous). C'est ce rendu qui, une fois
   * l'equivalence confirmee en production, remplacera l'appel a
   * formatBotMessageHtml() dans addMessage()/addStreamingBotMessage().
   */
  function renderBlocksToHtml(blocks) {
    let html = '';
    (Array.isArray(blocks) ? blocks : []).forEach((block) => {
      switch (block.type) {
        case 'code': {
          // formatBotMessageHtml stocke un placeholder de bloc de code dans le
          // flux de lignes normal : la ligne-placeholder retombe toujours
          // dans la branche "paragraphe" generique (<p>...</p>) avant que
          // restoreCodeBlocks() n'y substitue le HTML du <figure>. D'ou ce
          // <p> englobant, reproduit ici a l'identique.
          const language = block.lang || '';
          const highlighted = highlightCodeForAst(block.code, language);
          const label = language || 'code';
          html += `<p><figure class="ai-assistant-code-block">
          <figcaption>${escapeHtml(label)}</figcaption>
          <pre><code class="language-${escapeHtml(language || 'plain')}">${highlighted}</code></pre>
        </figure></p>`;
          break;
        }
        case 'heading':
          html += `<h${block.level} class="ai-assistant-heading ai-assistant-heading--h${block.level}">${renderInlineMarkdownToHtml(block.text)}</h${block.level}>`;
          break;
        case 'blockquote':
          html += `<blockquote>${renderInlineMarkdownToHtml(block.text)}</blockquote>`;
          break;
        case 'list': {
          const tag = block.ordered ? 'ol' : 'ul';
          const startAttr = block.ordered && block.start > 1 ? ` start="${block.start}"` : '';
          html += `<${tag}${startAttr}>`;
          block.items.forEach((item) => {
            html += `<li>${renderInlineMarkdownToHtml(item.text)}`;
            item.details.forEach((detail) => {
              html += `<p class="ai-assistant-list-detail">${renderInlineMarkdownToHtml(detail)}</p>`;
            });
            html += '</li>';
          });
          html += `</${tag}>`;
          break;
        }
        case 'table': {
          const columnCount = block.rows[0]?.length || 0;
          const columnClass = `ai-assistant-table--cols-${Math.min(Math.max(columnCount, 1), 10)}`;
          const wideClass = columnCount >= 5 ? ' ai-assistant-table--wide' : '';
          html += `<div class="ai-assistant-table-wrap${wideClass}" data-columns="${columnCount}"><table class="ai-assistant-table ${columnClass}">`;
          block.rows.forEach((cells, idx) => {
            const cellTag = idx === 0 ? 'th' : 'td';
            html += '<tr>' + cells.map((cell) => `<${cellTag}>${renderInlineMarkdownToHtml(cell)}</${cellTag}>`).join('') + '</tr>';
          });
          html += '</table></div>';
          if (block.trailingParagraphs.length) {
            html += block.trailingParagraphs.map((line) => `<p>${renderInlineMarkdownToHtml(line)}</p>`).join('');
          }
          break;
        }
        case 'invalid_table':
          html += renderInvalidMarkdownTableRowsAsParagraphs(block.rawRows, renderInlineMarkdownToHtml);
          break;
        case 'paragraph':
          html += `<p>${renderInlineMarkdownToHtml(block.text)}</p>`;
          break;
        default:
          break;
      }
    });
    return html;
  }

  /**
   * Re-serialise un AST de blocs en Markdown canonique (Phase 3, export MD).
   * Le texte inline de chaque bloc reste tel quel (markdown brut : **gras**,
   * [S1], [lien](url)...), seule la STRUCTURE est normalisee : titres avec
   * un espace apres les #, listes renumerotees/puces uniformes, tableaux avec
   * ligne de separation | --- |, blocs de code en fences. Doit etre
   * HTML-stable : reparser le Markdown produit doit redonner exactement le
   * meme HTML (verifie par le self-test Phase 3 et le harnais Node).
   */
  function renderBlocksToMarkdown(blocks) {
    // Cas degenere : un unique paragraphe de repli (texte vide/espaces seuls,
    // cf. parseMarkdownToBlocks). On renvoie son texte verbatim, sans
    // trim/collapse, pour rester strictement HTML-stable au reparse.
    if (Array.isArray(blocks) && blocks.length === 1 && blocks[0].type === 'paragraph' && blocks[0].rawFallback) {
      return blocks[0].text;
    }
    const parts = [];
    (Array.isArray(blocks) ? blocks : []).forEach((block) => {
      switch (block.type) {
        case 'code':
          parts.push('```' + (block.lang || '') + '\n' + block.code + '\n```');
          break;
        case 'heading':
          parts.push(`${'#'.repeat(block.level)} ${block.text}`);
          break;
        case 'blockquote':
          parts.push(`> ${block.text}`);
          break;
        case 'list': {
          const lines = [];
          block.items.forEach((item, index) => {
            const marker = block.ordered ? `${block.start + index}.` : '-';
            lines.push(`${marker} ${item.text}`);
            // Les details (lignes de continuation d'un item) sont reindentes
            // pour rester rattaches a l'item lors d'un futur reparse.
            item.details.forEach((detail) => lines.push(`  ${detail}`));
          });
          parts.push(lines.join('\n'));
          break;
        }
        case 'table': {
          const lines = [];
          block.rows.forEach((cells, idx) => {
            lines.push(`| ${cells.join(' | ')} |`);
            if (idx === 0) lines.push(`| ${cells.map(() => '---').join(' | ')} |`);
          });
          parts.push(lines.join('\n'));
          if (block.trailingParagraphs.length) {
            block.trailingParagraphs.forEach((line) => parts.push(line));
          }
          break;
        }
        case 'invalid_table':
          parts.push(block.rawRows.join('\n'));
          break;
        case 'paragraph':
          parts.push(block.rawFallback ? block.text : block.text);
          break;
        default:
          break;
      }
    });
    return parts.join('\n\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  // Filet de securite Phase 1 : compare formatBotMessageHtml() (canonique,
  // toujours utilise en production) au pipeline AST equivalent, sur un jeu
  // de textes representatifs (court, long structure, titres, tableau,
  // citations, sources RAG, liste numerotee, sous-sections, code, symboles/
  // accents). Ne s'execute qu'en local (localhost) et ne fait QUE logger un
  // avertissement en cas d'ecart — ne bloque jamais le rendu reel, qui
  // continue de passer par formatBotMessageHtml().
  function selfTestMarkdownAst() {
    const fixtures = [
      'Réponse courte avec accents : café, élève, hôtel.',
      '## Titre\n\nUn paragraphe avec **gras**, *italique* et `code`.\n\n### Sous-titre\n\nAutre paragraphe.',
      '1. Premier point\n2. Deuxième point\n   suite du deuxième point\n3. Troisième point',
      '- Item A\n- Item B avec [lien](https://example.com)\n- Item C',
      '| Colonne 1 | Colonne 2 |\n| --- | --- |\n| a | b |\n| c | d |',
      'Voici une citation [1] et une autre [2], ainsi qu\'une source projet [S1].',
      '> Une citation en bloc.\n\nUn paragraphe normal après.',
      '```js\nconst x = 1;\nfunction f() { return x; }\n```',
      'Flèches et symboles : → ⇒ ≥ ≤ — et emoji 🚀✨.',
      '## Section\n| A | B | C |\n| --- | --- | --- |\n| 1 | 2 | 3 |\n\nTexte après le tableau.'
    ];
    const mismatches = [];
    fixtures.forEach((fixture, index) => {
      try {
        const expected = formatBotMessageHtml(fixture);
        const actual = renderBlocksToHtml(parseMarkdownToBlocks(fixture));
        if (expected !== actual) mismatches.push({ index, fixture, expected, actual });
      } catch (error) {
        mismatches.push({ index, fixture, error: error instanceof Error ? error.message : String(error) });
      }
    });
    if (mismatches.length) {
      console.warn('[markdown-ast] Ecarts detectes entre formatBotMessageHtml et l\'AST (Phase 1, non bloquant) :', mismatches);
    } else {
      console.info('[markdown-ast] Phase 1 : equivalence confirmee sur', fixtures.length, 'fixtures.');
    }
    return mismatches;
  }

  const AI_MARKDOWN_AST_IS_LOCAL = typeof window !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(window.location?.hostname || '');

  if (AI_MARKDOWN_AST_IS_LOCAL) {
    try { selfTestMarkdownAst(); } catch (error) { /* jamais bloquant */ }
  }

  // ── Phase 2 : bascule du chat live + historique vers l'AST partage ──────
  //
  // Flag interne (pas d'UI, pas de réglage utilisateur) : true = chat live
  // (addStreamingBotMessage) et historique (addMessage) passent par
  // renderMarkdownToHtml() ci-dessous, qui consomme parseMarkdownToBlocks()
  // + renderBlocksToHtml(). formatBotMessageHtml() reste defini tel quel et
  // sert de filet de secours automatique en cas d'erreur du renderer AST,
  // ainsi que de reference pour le self-test (Phase 1) et pour l'export PDF
  // (openPrintablePdf, volontairement non touche dans cette phase).
  const AI_MARKDOWN_AST_PHASE2_ENABLED = true;

  // ── Phase 5 : moteur Markdown externe (marked + DOMPurify) ──────────────
  //
  // Remplace le parsing maison pour le rendu CHAT uniquement (live +
  // historique). Motivation : le parser ligne-par-ligne ne gere ni les listes
  // imbriquees, ni le gras multi-lignes, ni les nombreux cas limites GFM —
  // marked les gere nativement, et DOMPurify sanitise le HTML produit (le
  // pipeline regex→innerHTML historique n'avait pas de sanitizer dedie).
  // Les exports MD/HTML/PDF/DOCX restent VOLONTAIREMENT sur l'AST partage
  // (phases 3/4) : leur contrat est teste et independant du rendu chat.
  // Triple filet : marked pas encore charge (CDN lent/bloque) OU erreur OU
  // window.DBS_AI_MARKDOWN_ENGINE = 'legacy' => repli AST puis
  // formatBotMessageHtml, exactement comme avant cette phase.
  const AI_MARKDOWN_ENGINE_PHASE5_ENABLED = window.DBS_AI_MARKDOWN_ENGINE !== 'legacy';
  const MARKED_SCRIPT_URL = 'https://cdnjs.cloudflare.com/ajax/libs/marked/16.3.0/lib/marked.umd.min.js';
  const DOMPURIFY_SCRIPT_URL = 'https://cdnjs.cloudflare.com/ajax/libs/dompurify/3.4.8/purify.min.js';
  let markdownEngineLoaderPromise = null;

  function loadExternalScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      const integrity = SRI_HASHES[src];
      if (integrity) {
        script.integrity = integrity;
        script.crossOrigin = 'anonymous';
      }
      script.onload = () => resolve();
      script.onerror = () => reject(new Error(`script_load_failed:${src}`));
      document.head.appendChild(script);
    });
  }

  function markdownEngineAvailable() {
    return typeof window.marked?.parse === 'function' && typeof window.DOMPurify?.sanitize === 'function';
  }

  // Chargement PRECOCE (des l'init, pas au premier message) pour que le
  // moteur soit pret avant la premiere reponse. Best-effort : tout echec
  // laisse markdownEngineAvailable() a false et le rendu retombe sur l'AST.
  function loadMarkdownEngineLibraries() {
    if (markdownEngineAvailable()) return Promise.resolve();
    if (markdownEngineLoaderPromise) return markdownEngineLoaderPromise;
    markdownEngineLoaderPromise = Promise.all([
      typeof window.marked?.parse === 'function' ? Promise.resolve() : loadExternalScript(MARKED_SCRIPT_URL),
      typeof window.DOMPurify?.sanitize === 'function' ? Promise.resolve() : loadExternalScript(DOMPURIFY_SCRIPT_URL)
    ]).then(() => {
      if (!markdownEngineAvailable()) throw new Error('markdown_engine_globals_missing');
      console.info('[markdown-engine] Phase 5 active : rendu chat via marked + DOMPurify.');
    }).catch((error) => {
      markdownEngineLoaderPromise = null;
      console.warn('[markdown-engine] chargement impossible, le rendu AST reste utilise', error?.message || error);
    });
    return markdownEngineLoaderPromise;
  }

  // Remplace des motifs dans les NOEUDS TEXTE d'un sous-arbre (jamais dans le
  // HTML serialise : aucune chance de casser des attributs), en sautant les
  // blocs de code. Sert aux citations [1]/[12] et aux emojis.
  function replaceInTextNodes(root, regex, buildNode) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        for (let el = node.parentElement; el && el !== root; el = el.parentElement) {
          if (el.tagName === 'PRE' || el.tagName === 'CODE') return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    textNodes.forEach((node) => {
      const text = node.nodeValue || '';
      regex.lastIndex = 0;
      if (!regex.test(text)) return;
      regex.lastIndex = 0;
      const fragment = document.createDocumentFragment();
      let lastIndex = 0;
      let match;
      while ((match = regex.exec(text)) !== null) {
        if (match.index > lastIndex) fragment.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
        fragment.appendChild(buildNode(match));
        lastIndex = match.index + match[0].length;
        if (!regex.global) break;
      }
      if (lastIndex < text.length) fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
      node.parentNode.replaceChild(fragment, node);
    });
  }

  // Applique au DOM produit par marked le MEME contrat HTML que le renderer
  // AST : classes de titres, enveloppe/classes de tableaux (consommees par
  // enhanceTables + stabilizeTableLayouts), structure figure/figcaption des
  // blocs de code (consommee par enhanceCodeBlocks), liens stylises, sup de
  // citations (consommes par replaceCitationsWithSourceNames) et spans emoji.
  function postProcessMarkedDom(container) {
    container.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((heading) => {
      const level = Number(heading.tagName.slice(1));
      heading.classList.add('ai-assistant-heading', `ai-assistant-heading--h${level}`);
    });

    container.querySelectorAll('a[href]').forEach((anchor) => {
      anchor.classList.add('ai-assistant-inline-link');
      anchor.setAttribute('target', '_blank');
      anchor.setAttribute('rel', 'noopener noreferrer');
    });

    container.querySelectorAll('table').forEach((table) => {
      if (table.closest('.ai-assistant-table-wrap')) return;
      const columnCount = table.rows?.[0]?.cells?.length || 0;
      const columnClass = `ai-assistant-table--cols-${Math.min(Math.max(columnCount, 1), 10)}`;
      table.classList.add('ai-assistant-table', columnClass);
      if (columnCount >= 5) table.classList.add('ai-assistant-table--wide');
      const wrap = document.createElement('div');
      wrap.className = `ai-assistant-table-wrap${columnCount >= 5 ? ' ai-assistant-table--wide' : ''}`;
      wrap.dataset.columns = String(columnCount);
      table.parentNode.insertBefore(wrap, table);
      wrap.appendChild(table);
    });

    container.querySelectorAll('pre > code').forEach((code) => {
      const pre = code.parentElement;
      if (pre.closest('.ai-assistant-code-block')) return;
      const languageMatch = (code.getAttribute('class') || '').match(/language-([a-z0-9+#.-]+)/i);
      const language = (languageMatch?.[1] || '').toLowerCase();
      const figure = document.createElement('figure');
      figure.className = 'ai-assistant-code-block';
      const caption = document.createElement('figcaption');
      caption.textContent = language || 'code';
      figure.appendChild(caption);
      pre.parentNode.insertBefore(figure, pre);
      figure.appendChild(pre);
      code.className = `language-${language || 'plain'}`;
      // Reutilise la coloration legere existante (memes classes ai-token que
      // le renderer AST) : highlightCodeForAst echappe elle-meme le code.
      code.innerHTML = highlightCodeForAst(code.textContent || '', language);
    });

    replaceInTextNodes(container, /\[(\d{1,2})\]/g, (match) => {
      const sup = document.createElement('sup');
      sup.className = 'ai-assistant-citation';
      sup.textContent = `[${match[1]}]`;
      return sup;
    });

    replaceInTextNodes(
      container,
      /(\p{Extended_Pictographic}(?:️|︎)?(?:‍\p{Extended_Pictographic}(?:️|︎)?)*)/gu,
      (match) => {
        const span = document.createElement('span');
        span.className = 'ai-assistant-emoji';
        span.textContent = match[0];
        return span;
      }
    );
  }

  function renderMarkdownWithEngine(rawText) {
    // Memes pre-normalisations que le chemin AST : elles corrigent des
    // sorties de modele reelles (tableaux colles sur une ligne, titres
    // agglutines), pas des defauts du parser.
    const normalized = splitInlineMarkdownTableLines(normalizeMarkdownBeforeRender(rawText));
    const parsed = window.marked.parse(normalized, { gfm: true, breaks: true, async: false });
    // FORBID_TAGS img : le parser legacy echappait tout HTML brut, donc une
    // <img> injectee (reponse modele ou document RAG malveillant) ne se
    // rendait jamais — on conserve cette garantie (anti-pixel de tracking).
    const clean = window.DOMPurify.sanitize(String(parsed || ''), { FORBID_TAGS: ['img'] });
    const container = document.createElement('div');
    container.innerHTML = clean;
    postProcessMarkedDom(container);
    return container.innerHTML;
  }

  if (AI_MARKDOWN_ENGINE_PHASE5_ENABLED) {
    try { loadMarkdownEngineLibraries(); } catch (_) { /* jamais bloquant */ }
  }

  /**
   * Point d'entree unique pour le rendu Markdown -> HTML du chat (live et
   * historique). Tant que AI_MARKDOWN_AST_PHASE2_ENABLED est actif, tente le
   * pipeline AST (parseMarkdownToBlocks + renderBlocksToHtml) ; si une
   * exception survient OU si le resultat est manifestement vide pour un
   * texte source non-vide, retombe immediatement sur formatBotMessageHtml()
   * (jamais d'écran blanc). Le flag peut etre repasse a false sans toucher
   * a aucun appelant pour revenir integralement au comportement Phase 1.
   */
  function renderMarkdownToHtml(rawText) {
    // Phase 5 : marked + DOMPurify des que le moteur est charge. Repli
    // transparent sur l'AST (puis formatBotMessageHtml) sinon ou en erreur.
    if (AI_MARKDOWN_ENGINE_PHASE5_ENABLED && markdownEngineAvailable()) {
      try {
        const html = renderMarkdownWithEngine(rawText);
        if (html || !String(rawText || '').trim()) return html;
        console.warn('[markdown-engine] rendu vide pour une entree non vide, repli AST');
      } catch (error) {
        console.warn('[markdown-engine] erreur de rendu, repli sur le renderer AST', error instanceof Error ? error.message : error);
      }
    }
    if (!AI_MARKDOWN_AST_PHASE2_ENABLED) return formatBotMessageHtml(rawText);
    try {
      // Normalise les listes compactes AVANT parsing AST, pour que les deux chemins
      // (Phase 2 AST + Phase 1 fallback formatBotMessageHtml) les traitent correctement.
      const normalized = normalizeMarkdownBeforeRender(rawText);
      const blocks = parseMarkdownToBlocks(normalized);
      const html = renderBlocksToHtml(blocks);
      if (!html && String(rawText || '').trim()) {
        throw new Error('ast_render_empty_for_non_empty_input');
      }
      return html;
    } catch (error) {
      console.warn('[markdown-ast] Phase 2 : erreur dans le renderer AST, repli sur formatBotMessageHtml()', error instanceof Error ? error.message : error);
      return formatBotMessageHtml(rawText);
    }
  }

  if (AI_MARKDOWN_AST_PHASE2_ENABLED && AI_MARKDOWN_AST_IS_LOCAL) {
    console.info('[markdown-ast] Phase 2 active : chat live et historique utilisent le renderer AST partage.');
  }

  // ── Phase 3 : exports (HTML d'abord, puis Markdown) via l'AST partage ────
  //
  // Flag interne unique. true = l'export HTML construit son corps avec
  // renderBlocksToHtml(parseMarkdownToBlocks(...)) (puis re-applique la MEME
  // fonction de remplacement des citations, reutilisee telle quelle), et
  // l'export Markdown re-serialise l'AST en Markdown canonique via
  // renderBlocksToMarkdown(). Les anciens chemins (DOM innerHTML pour HTML,
  // getLiveExportText() brut pour MD) restent en place et servent de repli
  // automatique en cas d'erreur ou si le flag est repasse a false.
  // PDF et DOCX ne sont VOLONTAIREMENT pas touches dans cette phase
  // (cf. demande : "PDF/DOCX apres seulement, avec prudence").
  const AI_MARKDOWN_AST_PHASE3_ENABLED = true;

  // Self-test Phase 3 (local, non bloquant) : verifie que renderBlocksToMarkdown
  // est HTML-stable — reparser le Markdown re-serialise redonne exactement le
  // meme HTML que l'AST d'origine. Couvre titres, listes, tableaux, citations,
  // code, et une section "sources" en Markdown.
  function selfTestMarkdownAstPhase3() {
    const fixtures = [
      '## Titre\n\nParagraphe avec **gras** et `code`.\n\n### Sous-titre\n\nFin.',
      '1. Premier\n2. Deuxième\n   détail du deuxième\n3. Troisième',
      '- Item A\n- Item B avec [lien](https://example.com)\n- Item C',
      '| Colonne 1 | Colonne 2 |\n| --- | --- |\n| a | b |\n| c | d |',
      'Citation web [1] et source projet [S1] dans le texte.',
      '```js\nconst x = 1;\nfunction f() { return x; }\n```',
      'Texte avant.\n\n### Sources utilisées\n- [S1] Document A — md — chunk 1\n- [S2] Document B — md — chunk 3',
      '## Section\n| A | B | C |\n| --- | --- | --- |\n| 1 | 2 | 3 |\n\nTexte après le tableau.'
    ];
    const mismatches = [];
    fixtures.forEach((fixture, index) => {
      try {
        const blocks = parseMarkdownToBlocks(fixture);
        const htmlExpected = renderBlocksToHtml(blocks);
        const md = renderBlocksToMarkdown(blocks);
        const htmlAfterRoundtrip = renderBlocksToHtml(parseMarkdownToBlocks(md));
        if (htmlExpected !== htmlAfterRoundtrip) {
          mismatches.push({ index, fixture, md, htmlExpected, htmlAfterRoundtrip });
        }
      } catch (error) {
        mismatches.push({ index, fixture, error: error instanceof Error ? error.message : String(error) });
      }
    });
    if (mismatches.length) {
      console.warn('[markdown-ast] Phase 3 : ecarts de stabilite Markdown (non bloquant) :', mismatches);
    } else {
      console.info('[markdown-ast] Phase 3 : serialisation Markdown HTML-stable sur', fixtures.length, 'fixtures.');
    }
    return mismatches;
  }

  /**
   * Export Markdown via l'AST (Phase 3). Re-serialise le texte normalise en
   * Markdown canonique. Repli automatique sur le texte brut (comportement
   * historique) en cas d'erreur ou si le flag est desactive.
   */
  function buildMarkdownExportText(rawExportText) {
    if (!AI_MARKDOWN_AST_PHASE3_ENABLED) return rawExportText;
    try {
      // Normalise aussi pour le Markdown export
      const normalized = normalizeMarkdownBeforeRender(rawExportText);
      const md = renderBlocksToMarkdown(parseMarkdownToBlocks(normalized));
      if (!md && String(rawExportText || '').trim()) throw new Error('ast_md_empty_for_non_empty_input');
      return md;
    } catch (error) {
      console.warn('[markdown-ast] Phase 3 MD : repli sur le texte brut', error instanceof Error ? error.message : error);
      return rawExportText;
    }
  }

  /**
   * Corps HTML d'export via l'AST (Phase 3). Construit le corps depuis le
   * texte d'export normalise (meme source que MD/PDF/DOCX), puis re-applique
   * la MEME fonction de remplacement des citations que le chat
   * (replaceCitationsWithSourceNames, reutilisee telle quelle, jamais
   * modifiee) sur un noeud detache, en se servant des sources stockees sur la
   * bulle. Repli automatique sur l'ancien chemin (DOM innerHTML nettoye) en
   * cas d'erreur ou si le flag est desactive.
   */
  function buildExportHtmlBody(bubble, contentNode) {
    const oldPath = () => cleanExportHtmlContent(contentNode?.innerHTML || '');
    if (!AI_MARKDOWN_AST_PHASE3_ENABLED) return { html: oldPath(), alreadyClean: false };
    try {
      const text = String(bubble?._assistantRawText || contentNode?.innerText || '').trim();
      if (!text) throw new Error('empty_export_text');
      // Normalise aussi pour l'export, avant parsing AST
      const normalized = normalizeMarkdownBeforeRender(text);
      const bodyHtml = renderBlocksToHtml(parseMarkdownToBlocks(normalized));
      if (!bodyHtml) throw new Error('ast_export_body_empty');
      const payload = bubble?._sourcesPayload;
      if (payload && ((payload.ragSources && payload.ragSources.length) || (payload.webSources && payload.webSources.length))) {
        const container = document.createElement('div');
        container.innerHTML = bodyHtml;
        replaceCitationsWithSourceNames(container, payload.ragSources || [], payload.webSources || []);
        return { html: container.innerHTML, alreadyClean: true };
      }
      return { html: bodyHtml, alreadyClean: true };
    } catch (error) {
      console.warn('[markdown-ast] Phase 3 HTML : repli sur le DOM live', error instanceof Error ? error.message : error);
      return { html: oldPath(), alreadyClean: false };
    }
  }

  if (AI_MARKDOWN_AST_IS_LOCAL) {
    try { selfTestMarkdownAstPhase3(); } catch (error) { /* jamais bloquant */ }
    if (AI_MARKDOWN_AST_PHASE3_ENABLED) {
      console.info('[markdown-ast] Phase 3 active : exports HTML et Markdown utilisent le renderer AST partage (PDF/DOCX inchanges).');
    }
  }

  // ── Phase 4 : exports PDF + DOCX via l'AST partage ───────────────────────
  //
  // true = downloadPdfDocument() et buildDocxDocumentXml() construisent leur
  // contenu a partir de parseMarkdownToBlocks() (meme AST que chat/HTML/MD),
  // en reutilisant tous les helpers de dessin existants (drawPdfTable,
  // drawPdfWrappedText, buildDocxParagraph, buildDocxTable...). Les anciens
  // parseurs ligne-par-ligne restent en place et servent de repli automatique
  // (try/catch) en cas d'erreur ou si le flag est repasse a false.
  const AI_MARKDOWN_AST_PHASE4_ENABLED = true;

  // Numerotation des citations coherente avec le chat pour les exports texte
  // (PDF/DOCX). Le chat remplace [S{id}] par (n) ou n = position de la source
  // dans la liste (cf. buildRagSourceNumberMap, reutilise tel quel, jamais
  // modifie). On applique la MEME correspondance au niveau texte avant
  // parsing, sans toucher a la logique de citations du chat. Les citations web
  // [n] sont deja des numeros coherents avec la liste de sources : on les
  // laisse telles quelles.
  function applyCitationNumberingForExport(text, sourcesPayload) {
    if (!sourcesPayload) return text;
    const ragSources = Array.isArray(sourcesPayload.ragSources) ? sourcesPayload.ragSources : [];
    if (!ragSources.length) return text;
    const numberById = buildRagSourceNumberMap(ragSources);
    const numbered = String(text || '').replace(/\[S(\d{1,3})\]/g, (match, id) => {
      const number = numberById.get(Number(id));
      return number ? `[${number}]` : match;
    });
    return window.DBSMissions?.superscript(numbered) ?? numbered;
  }

  function stabilizeTableLayouts(root = document) {
    const scope = root && root.querySelectorAll ? root : document;
    const wraps = scope.querySelectorAll('.ai-assistant-table-wrap');
    wraps.forEach((wrap) => {
      const table = wrap.querySelector('.ai-assistant-table');
      if (!table) return;
      const columns = Number(wrap.dataset.columns || table.rows?.[0]?.cells?.length || 0);
      wrap.classList.toggle('is-scrollable', table.scrollWidth > wrap.clientWidth + 2);
      wrap.classList.toggle('is-wide-table', columns >= 5);
      if (wrap.scrollLeft < 0 || wrap.scrollLeft > table.scrollWidth) wrap.scrollLeft = 0;
    });
  }

  function stabilizeTableLayoutsSoon(root = document) {
    stabilizeTableLayouts(root);
    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(() => stabilizeTableLayouts(root));
      window.requestAnimationFrame(() => {
        const scope = root && root.querySelectorAll ? root : document;
        scope.querySelectorAll('.ai-assistant-table-wrap').forEach((wrap) => { wrap.scrollLeft = 0; });
        stabilizeTableLayouts(root);
      });
    }
    window.setTimeout(() => stabilizeTableLayouts(root), 120);
    window.setTimeout(() => stabilizeTableLayouts(root), 360);
  }

  if (!window.__aiAssistantTableResizeListener) {
    window.__aiAssistantTableResizeListener = true;
    let tableResizeTimer = null;
    window.addEventListener('resize', () => {
      window.clearTimeout(tableResizeTimer);
      tableResizeTimer = window.setTimeout(() => stabilizeTableLayoutsSoon(document), 120);
    });
  }

  // Remplace dans la réponse rendue les marqueurs de citation [S1] (document
  // projet) par le NOM du document, et [1] (web) par le domaine cliquable, le
  // tout dans un style dédié (accent + gras + italique).
  // Numerote les sources RAG dans l'ordre d'utilisation (meme ordre que le
  // tableau ragSources fourni a attachSourcesPanelTrigger / appendRagSources),
  // pour que le marqueur inline (n) corresponde exactement a la carte (n) du
  // panneau Sources.
  // Cle de deduplication d'une source RAG : documentId si present (cas
  // normal — fichier reellement indexe), sinon le nom du document (repli
  // pour les sources sans documentId, ex. memoire projet). Un meme document
  // peut etre cite plusieurs fois dans une reponse (plusieurs passages/
  // chunks distincts extraits du meme fichier, chacun avec son propre
  // identifiant sequentiel K1/K2/... attribue cote serveur — cf.
  // cloudflare/knowledge/contextBuilder.js, citationId = `K${citations.length+1}`
  // qui incremente PAR PASSAGE, jamais par document) : sans cette cle, le
  // panneau Sources affichait une carte par PASSAGE cite au lieu d'une carte
  // par DOCUMENT reel (ex. "État du projet SAFE.pdf" cite 4 fois dans le
  // texte -> 2 cartes identiques dans le panneau, pour 2 passages distincts
  // du meme fichier).
  function ragSourceDedupeKey(source) {
    return source?.documentId || `name:${source?.documentName || ''}`;
  }

  // Numerote les sources RAG PAR DOCUMENT UNIQUE (pas par citation/passage) :
  // deux citations issues du meme document (meme ragSourceDedupeKey)
  // partagent desormais le meme numero, pour que le marqueur inline (n)
  // corresponde a la carte (n) du panneau Sources — qui n'affiche plus
  // qu'une carte par document (cf. dedupeRagSources).
  function buildRagSourceNumberMap(ragSources) {
    const numberById = new Map();
    const numberByDedupeKey = new Map();
    let nextNumber = 1;
    (ragSources || []).forEach((s) => {
      const id = Number(s?.id);
      if (!id) return;
      const key = ragSourceDedupeKey(s);
      let number = numberByDedupeKey.get(key);
      if (!number) {
        number = nextNumber;
        nextNumber += 1;
        numberByDedupeKey.set(key, number);
      }
      numberById.set(id, number);
    });
    return numberById;
  }

  // Reduit une liste de sources RAG a une entree par document unique (cf.
  // ragSourceDedupeKey), en gardant la PREMIERE occurrence rencontree — donc
  // le meme document qu'utilise buildRagSourceNumberMap pour son numero.
  // Utilisee uniquement pour la LISTE de cartes du panneau Sources ; le
  // texte de la reponse continue de citer chaque passage individuellement
  // (plusieurs pastilles inline pour le meme document restent normales,
  // seul le panneau lateral ne doit montrer qu'une carte par fichier).
  function dedupeRagSources(ragSources) {
    const seen = new Set();
    const result = [];
    (ragSources || []).forEach((source) => {
      const key = ragSourceDedupeKey(source);
      if (seen.has(key)) return;
      seen.add(key);
      result.push(source);
    });
    return result;
  }

  // Libelle court d'un document pour la pastille de citation : on retire
  // l'extension (bruit visuel) et on tronque, le nom complet restant en
  // infobulle et dans le panneau Sources.
  function shortDocumentLabel(name, maxLength = 26) {
    const base = String(name || '').replace(/\.[a-z0-9]{2,5}$/i, '').trim() || String(name || '');
    return base.length > maxLength ? `${base.slice(0, maxLength - 1).trimEnd()}…` : base;
  }

  function replaceCitationsWithSourceNames(root, ragSources, webSources) {
    if (!root) return;
    const ragMap = new Map();
    const ragNumberById = buildRagSourceNumberMap(ragSources);
    (ragSources || []).forEach((s) => {
      const id = Number(s?.id);
      if (id && s?.documentName) ragMap.set(id, { name: String(s.documentName), number: ragNumberById.get(id), documentId: s.documentId || '', documentType: s.documentType || '' });
    });
    const webMap = new Map();
    (webSources || []).forEach((s) => { const idx = Number(s?.index); if (idx && /^https?:\/\//i.test(s?.link || '')) webMap.set(idx, s); });
    if (!ragMap.size && !webMap.size) return;

    if (ragMap.size) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      const targets = [];
      while (walker.nextNode()) { if (/\[S\d{1,3}\]/.test(walker.currentNode.nodeValue)) targets.push(walker.currentNode); }
      targets.forEach((node) => {
        const text = node.nodeValue;
        const frag = document.createDocumentFragment();
        let last = 0; let m; const re = /\[S(\d{1,3})\]/g;
        while ((m = re.exec(text))) {
          const entry = ragMap.get(Number(m[1]));
          if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
          if (entry) {
            // Pastille documentaire : affiche le NUMERO du badge correspondant
            // dans le panneau des sources (ex: [1], [2], [3]). Cliquable : ouvre
            // le document ou le panneau Sources. Les documents indexes n'ont pas
            // d'URL publique, d'où le panneau plutot qu'un lien vers un fichier.
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'ai-citation-badge';
            chip.title = entry.name;
            chip.dataset.sourceNumber = String(entry.number);
            // Affiche simplement le numéro du badge [1], [2], etc.
            chip.textContent = entry.number;
            chip.addEventListener('click', async () => {
              // Meme comportement "ouvrir le vrai document" que les cartes du
              // panneau Sources (cf. openRagSourceDocument, partagee) — la
              // pastille inline n'ouvrait jusqu'ici QUE le panneau lateral,
              // jamais le document lui-meme. Repli sur le panneau seulement
              // si le document est introuvable localement (ex. non mis en
              // cache dans ce navigateur).
              //
              // root est directement la bulle du message (bubble/botBubble
              // selon l'appelant, cf. signature de replaceCitationsWithSourceNames) :
              // lu via fermeture plutot que chip.closest('[data-message-id]')
              // — pas de dependance a la stabilite de l'arbre DOM entre la
              // creation du chip et le clic de l'utilisateur (attachSourcesPanelTrigger,
              // qui pose root.dataset.messageId, tourne juste apres ce rendu,
              // donc l'attribut est deja present bien avant tout clic reel).
              const opened = entry.documentId ? await openRagCitationTarget(entry) : false;
              if (!opened && root.dataset.messageId) openSourcesPanelForMessage(root.dataset.messageId);
            });
            frag.appendChild(chip);
          } else {
            frag.appendChild(document.createTextNode(m[0]));
          }
          last = m.index + m[0].length;
        }
        if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
        node.parentNode.replaceChild(frag, node);
      });
      // Plusieurs extraits d'un même document à la suite : une seule pastille.
      root.querySelectorAll('.ai-citation-badge').forEach((chip) => {
        let previous = chip.previousSibling;
        while (previous?.nodeType === Node.TEXT_NODE && !previous.nodeValue.replace(/[\s,;]/g, '')) previous = previous.previousSibling;
        if (previous?.classList?.contains('ai-citation-badge') && previous.dataset.sourceNumber === chip.dataset.sourceNumber) {
          while (chip.previousSibling !== previous) chip.previousSibling.remove();
          chip.remove();
        }
      });
    }

    if (webMap.size) {
      root.querySelectorAll('sup.ai-assistant-citation').forEach((sup) => {
        const m = String(sup.textContent || '').match(/\[(\d{1,3})\]/);
        if (!m) return;
        const src = webMap.get(Number(m[1]));
        if (!src) return;
        const label = getWebSourceDomain(src.link) || src.title || '';
        if (!label) return;
        const link = document.createElement('a');
        link.className = 'ai-source-ref ai-source-ref-web';
        link.href = src.link;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = label;
        link.title = src.title || label;
        sup.replaceWith(link);
      });
    }
  }

  function addMessage(kind, text, sourcesMeta) {
    const bubble = document.createElement('article');
    bubble.className = `ai-assistant-message ai-assistant-message-${kind}`;
    bubble.setAttribute('data-role', kind === 'bot' ? 'assistant' : 'user');
    if (kind === 'bot') {
      const normalizedText = normalizeAssistantMarkdown(text);
      bubble._assistantRawText = normalizedText;
      bubble.innerHTML = renderMarkdownToHtml(normalizedText);
      const ragSourcesUsed = Array.isArray(sourcesMeta?.ragSourcesUsed) ? sourcesMeta.ragSourcesUsed : [];
      const webSourcesUsed = Array.isArray(sourcesMeta?.webSourcesUsed) ? sourcesMeta.webSourcesUsed : [];
      // Remplace les marqueurs de citation [S1] / [1] par le nom de la source.
      replaceCitationsWithSourceNames(bubble, ragSourcesUsed, webSourcesUsed);
      enhanceBotBubble(bubble);
      stabilizeTableLayoutsSoon(bubble);
      // Au rechargement d'une session, appendWebSearchSources() n'etait jamais
      // appelee (contrairement au flux live, cf. askAI) : le bloc "### Références
      // web" manquait alors dans _assistantRawText, donc dans l'export Markdown
      // d'un message rechargé. On aligne ici sur l'ordre du flux live.
      if (webSourcesUsed.length) appendWebSearchSources(bubble, webSourcesUsed);
      if (ragSourcesUsed.length) appendRagSources(bubble, ragSourcesUsed);
      if (ragSourcesUsed.length || webSourcesUsed.length) {
        attachSourcesPanelTrigger(bubble, { ragSources: ragSourcesUsed, webSources: webSourcesUsed });
      }
    } else {
      const p = document.createElement('p');
      p.textContent = text;
      bubble.appendChild(p);
    }
    messagesContainer.appendChild(bubble);
    scrollConversationToBottom('auto');
    return bubble;
  }

  function getAssistantAttachmentPreviewTray() {
    const form = document.getElementById('ai-assistant-form');
    if (!form) return null;
    let tray = document.getElementById('ai-assistant-attachment-preview-tray');
    if (!tray) {
      tray = document.createElement('div');
      tray.id = 'ai-assistant-attachment-preview-tray';
      tray.className = 'ai-assistant-attachment-preview-tray';
      form.prepend(tray);
    }
    return tray;
  }

  function rebuildPendingFileContext() {
    pendingFileContext = pendingFileContextBlocks.map((block) => block.text).filter(Boolean).join('\n\n');
  }

  function getAttachmentKindLabel(preview) {
    const kind = String(preview?.kind || '').toUpperCase();
    if (preview?.type === 'image') return currentLanguage === 'en' ? 'Image' : 'Image';
    return kind || (currentLanguage === 'en' ? 'Document' : 'Document');
  }

  function renderPendingAttachmentPreviews() {
    const tray = getAssistantAttachmentPreviewTray();
    if (!tray) return;
    const previews = pendingAttachmentPreviews.slice(0, maxLocalFilesPerPrompt);
    tray.hidden = previews.length === 0;
    tray.innerHTML = previews.map((preview) => {
      const name = String(preview.name || 'document');
      const id = String(preview.id || name);
      const isImage = preview.type === 'image' && preview.url;
      const body = isImage
        ? `<img class="ai-assistant-attachment-preview-thumb" src="${escapeHtml(preview.url)}" alt="${escapeHtml(name)}" loading="lazy">`
        : `<span class="ai-assistant-attachment-preview-file-icon">${escapeHtml(getAttachmentKindLabel(preview).slice(0, 4))}</span>`;
      const meta = [
        getAttachmentKindLabel(preview),
        preview.size ? fileSizeLabel(preview.size) : ''
      ].filter(Boolean).join(' · ');
      return `
        <article class="ai-assistant-attachment-preview ${isImage ? 'ai-assistant-attachment-preview-image' : 'ai-assistant-attachment-preview--file'}" data-attachment-id="${escapeHtml(id)}">
          ${body}
          <div class="ai-assistant-attachment-preview-meta">
            <strong>${escapeHtml(name)}</strong>
            <span>${escapeHtml(meta || (currentLanguage === 'en' ? 'Ready' : 'Prêt'))}</span>
          </div>
          <button class="ai-assistant-attachment-preview-remove" type="button" data-attachment-remove="${escapeHtml(id)}" aria-label="${escapeHtml(currentLanguage === 'en' ? `Remove ${name}` : `Supprimer ${name}`)}">×</button>
        </article>`;
    }).join('');
  }

  function removePendingAttachment(id) {
    const target = String(id || '');
    const removed = pendingAttachmentPreviews.find((preview) => String(preview.id || preview.name) === target);
    if (!removed) return;
    pendingAttachmentPreviews = pendingAttachmentPreviews.filter((preview) => String(preview.id || preview.name) !== target);
    pendingFileNames = pendingFileNames.filter((name) => name !== removed.name);
    pendingAttachmentFiles.delete(removed.name);
    pendingVisionAttachments = pendingVisionAttachments.filter((attachment) => String(attachment.id || attachment.name) !== target);
    pendingUploadMetadata = pendingUploadMetadata.filter((attachment) => String(attachment.id || attachment.name) !== target);
    pendingFileContextBlocks = pendingFileContextBlocks.filter((block) => String(block.id || block.name) !== target);
    rebuildPendingFileContext();
    renderPendingAttachmentPreviews();
  }

  // Indicateur de "réflexion en direct" façon Claude/ChatGPT : une courte
  // ligne de statut au-dessus des points animés, qui évolue au fil des
  // étapes réellement franchies côté client (lecture, consultation des
  // documents projet, recherche web, rédaction) — pas un texte figé. Si
  // aucune transition explicite n'arrive assez vite (réponse longue), une
  // rotation de phrases génériques prend le relais pour ne jamais paraître
  // figé, exactement comme ces assistants le font pour les réponses lentes.
  function addTypingMessage() {
    const bubble = document.createElement('article');
    bubble.className = 'ai-assistant-message ai-assistant-message-bot ai-assistant-message-typing';
    bubble.setAttribute('data-role', 'assistant');
    bubble.innerHTML = `
      <div class="ai-assistant-message-content">
        <span class="ai-assistant-reasoning-label">${escapeHtml(i18n.reasoningStart || i18n.thinking)}</span>
        <span class="ai-assistant-typing-dots" aria-hidden="true"><span></span><span></span><span></span></span>
      </div>`;
    messagesContainer.appendChild(bubble);
    scrollConversationToBottom('auto');

    const label = bubble.querySelector('.ai-assistant-reasoning-label');
    const fillerPhrases = [i18n.reasoningAnalyzing, i18n.reasoningComposing, i18n.reasoningStillWorking, i18n.reasoningFinalizing].filter(Boolean);
    let fillerIndex = 0;
    let stopped = false;

    function setPhase(text) {
      if (stopped || !label || !text) return;
      label.textContent = text;
      label.classList.remove('is-fading-in');
      void label.offsetWidth; // relance la transition d'apparition (reflow forcé)
      label.classList.add('is-fading-in');
    }

    // Première transition explicite peu après la création, le temps que la
    // détection RAG/web côté client (askAI) prenne le relais avec des
    // phrases précises sur ce qui est réellement en train de se passer.
    const introTimer = setTimeout(() => setPhase(i18n.reasoningAnalyzing), 900);
    const fillerTimer = setInterval(() => {
      setPhase(fillerPhrases[fillerIndex % fillerPhrases.length]);
      fillerIndex += 1;
    }, 2800);

    bubble._setReasoningPhase = setPhase;
    const originalRemove = bubble.remove.bind(bubble);
    bubble.remove = () => {
      stopped = true;
      clearTimeout(introTimer);
      clearInterval(fillerTimer);
      originalRemove();
    };
    return bubble;
  }

  // Pendant le streaming, un tableau Markdown encore en cours de generation
  // (derniere ligne du buffer toujours a l'interieur du tableau, sans ligne
  // vide qui le referme) peut etre reparse par marked avec un nombre de
  // colonnes different a chaque tick tant que la derniere ligne n'est pas
  // terminee — source de flashs/chevauchements visuels le temps qu'elle se
  // complete (davantage visible depuis que "Format favori: Tableau" rend les
  // tableaux plus frequents). On masque ce tableau encore ouvert derriere un
  // indicateur discret jusqu'a ce qu'une ligne vide (ou finalize(), qui ne
  // passe jamais par cette fonction) confirme qu'il est complet.
  function withholdIncompleteTrailingTable(text, placeholder) {
    const raw = String(text || '');
    const lines = raw.split('\n');
    let tableStart = -1;
    for (let i = lines.length - 1; i >= 0; i -= 1) {
      const line = lines[i];
      if (line.trim() === '') break;
      // Debut de ligne "|" suffisant (pas besoin du "|" de fermeture) : en
      // streaming, une ligne de tableau est le plus souvent capturee AVANT
      // que son dernier "|" soit arrive.
      if (/^\s*\|/.test(line)) { tableStart = i; continue; }
      break;
    }
    if (tableStart === -1) return raw;
    const block = lines.slice(tableStart);
    // Un vrai tableau GFM a une ligne d'entete PUIS une ligne separatrice
    // (---) : sous ce seuil, ce n'est qu'une ligne isolee commencant par
    // "|" (pas un tableau en cours), on ne masque rien.
    const hasSeparatorRow = block.length >= 2 && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(block[1]);
    if (!hasSeparatorRow) return raw;
    const before = lines.slice(0, tableStart).join('\n').replace(/\s+$/, '');
    return before ? `${before}\n\n${placeholder}` : placeholder;
  }

  // Bulle assistant alimentee par un VRAI flux SSE (par opposition a
  // addStreamingBotMessage ci-dessous, animation machine-a-ecrire sur un texte
  // deja complet). update() re-rend le Markdown accumule, throttle a ~90ms
  // pour ne pas saturer le DOM ; finalize() produit exactement le meme etat
  // final qu'addStreamingBotMessage (memes classes, memes enhancers).
  function beginLiveBotMessage() {
    const bubble = document.createElement('article');
    const content = document.createElement('div');
    bubble.className = 'ai-assistant-message ai-assistant-message-bot is-streaming';
    bubble.setAttribute('data-role', 'assistant');
    content.className = 'ai-assistant-message-content';
    bubble.appendChild(content);
    messagesContainer.appendChild(bubble);
    let lastRenderAt = 0;
    let pendingText = '';
    let renderTimer = 0;
    const renderNow = () => {
      const displayText = withholdIncompleteTrailingTable(pendingText, `_${i18n.tableStreamingPlaceholder}_`);
      content.innerHTML = `${renderMarkdownToHtml(displayText)}<span class="ai-assistant-stream-caret" aria-hidden="true"></span>`;
      scrollConversationToBottom('auto');
    };
    return {
      bubble,
      update(text) {
        pendingText = String(text || '');
        const now = performance.now();
        if (now - lastRenderAt >= 90) {
          lastRenderAt = now;
          if (renderTimer) { clearTimeout(renderTimer); renderTimer = 0; }
          renderNow();
        } else if (!renderTimer) {
          renderTimer = window.setTimeout(() => {
            renderTimer = 0;
            lastRenderAt = performance.now();
            renderNow();
          }, 90);
        }
      },
      finalize(finalText) {
        if (renderTimer) { clearTimeout(renderTimer); renderTimer = 0; }
        const normalized = normalizeAssistantMarkdown(finalText);
        bubble._assistantRawText = normalized;
        content.innerHTML = renderMarkdownToHtml(normalized);
        bubble.classList.remove('is-streaming');
        enhanceBotBubble(bubble);
        stabilizeTableLayoutsSoon(bubble);
        scrollConversationToBottom('auto');
        return bubble;
      }
    };
  }

  function addStreamingBotMessage(text) {
    const fullText = normalizeAssistantMarkdown(text);
    const bubble = document.createElement('article');
    const content = document.createElement('div');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    bubble.className = 'ai-assistant-message ai-assistant-message-bot is-streaming';
    bubble.setAttribute('data-role', 'assistant');
    bubble._assistantRawText = fullText;
    content.className = 'ai-assistant-message-content';
    bubble.appendChild(content);
    messagesContainer.appendChild(bubble);
    if (reducedMotion || fullText.length < 90) {
      content.innerHTML = renderMarkdownToHtml(fullText);
      bubble.classList.remove('is-streaming');
      enhanceBotBubble(bubble);
      stabilizeTableLayoutsSoon(bubble);
      scrollConversationToBottom('auto');
      return Promise.resolve(bubble);
    }
    return new Promise((resolve) => {
      let cursor = 0;
      const step = () => {
        cursor = Math.min(fullText.length, cursor + Math.max(2, Math.ceil(fullText.length / 85)));
        content.innerHTML = `${renderMarkdownToHtml(fullText.slice(0, cursor))}<span class="ai-assistant-stream-caret" aria-hidden="true"></span>`;
        scrollConversationToBottom('auto');
        if (cursor >= fullText.length) {
          content.innerHTML = renderMarkdownToHtml(fullText);
          bubble.classList.remove('is-streaming');
          enhanceBotBubble(bubble);
          stabilizeTableLayoutsSoon(bubble);
          resolve(bubble);
          return;
        }
        window.setTimeout(step, 18);
      };
      step();
    });
  }

  function copyTextToClipboard(text) {
    const safeText = String(text || '').trim();
    if (!safeText) return Promise.resolve(false);
    if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(safeText).then(() => true).catch(() => false);
    try {
      const area = document.createElement('textarea');
      area.value = safeText;
      area.setAttribute('readonly', '');
      area.style.position = 'absolute';
      area.style.left = '-9999px';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(area);
      return Promise.resolve(!!ok);
    } catch (error) { return Promise.resolve(false); }
  }

  // Copie riche : ecrit a la fois text/html (un VRAI tableau, colle comme une
  // grille dans Google Docs / Word) et text/plain (TSV, colle dans un tableur).
  // Repli sur la copie texte simple si l'API Clipboard riche est indisponible.
  async function copyTableToClipboard(tableEl) {
    if (!tableEl) return false;
    const rows = Array.from(tableEl.querySelectorAll('tr'));
    if (!rows.length) return false;

    const cellText = (cell) => (cell.innerText || cell.textContent || '').trim().replace(/\s+/g, ' ');
    const tsv = rows
      .map((tr) => Array.from(tr.querySelectorAll('th, td')).map(cellText).join('\t'))
      .join('\n');

    const htmlRows = rows.map((tr, rowIndex) => {
      const cells = Array.from(tr.querySelectorAll('th, td')).map((cell) => {
        const tag = rowIndex === 0 || cell.tagName === 'TH' ? 'th' : 'td';
        const style = tag === 'th'
          ? 'border:1px solid #cccccc;padding:6px 10px;background:#f2f2f2;text-align:left;font-weight:bold;'
          : 'border:1px solid #cccccc;padding:6px 10px;text-align:left;';
        return `<${tag} style="${style}">${escapeHtml(cellText(cell))}</${tag}>`;
      }).join('');
      return `<tr>${cells}</tr>`;
    }).join('');
    const html = `<table border="1" cellspacing="0" cellpadding="6" style="border-collapse:collapse;">${htmlRows}</table>`;

    try {
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([
          new window.ClipboardItem({
            'text/html': new Blob([html], { type: 'text/html' }),
            'text/plain': new Blob([tsv], { type: 'text/plain' })
          })
        ]);
        return true;
      }
    } catch (error) { /* repli ci-dessous */ }
    return copyTextToClipboard(tsv);
  }

  function slugifyDocumentTitle(text) {
    const source = String(text || '').split('\n').find((line) => line.trim()) || 'digital-blue-skye-document';
    return source
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 58) || 'digital-blue-skye-document';
  }

  let lastDownload = null;

  function downloadBlob(blob, filename) {
    lastDownload = { filename, size: blob.size, blob };
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
  }

  function getKnowledgeDownloadDataUrl(doc) {
    return doc?.downloadDataUrl || '';
  }

  function getKnowledgeDownloadFilename(doc) {
    const extension = getFileExtension(doc?.name) || (doc?.kind === 'image' ? 'jpg' : 'txt');
    const baseName = sanitizeFilename(String(doc?.name || 'bibliotheque').replace(/\.[^.]+$/, ''), 'bibliotheque');
    return `${baseName}.${extension}`;
  }

  function getKnowledgeFallbackText(doc) {
    return [
      `${i18n.libraryShownInChat}: ${doc?.name || 'document'}`,
      getLibraryDocumentMeta(doc || {}),
      '',
      (doc?.chunks || []).join('\n\n')
    ].filter(Boolean).join('\n');
  }

  function buildKnowledgeDocumentContextBlock(doc) {
    if (!doc) return '';
    const chunks = Array.isArray(doc.chunks) ? doc.chunks.filter(Boolean) : [];
    const content = chunks.length ? chunks.join('\n\n---\n\n') : getKnowledgeFallbackText(doc);
    return [
      `Document affiché dans le chat depuis la bibliothèque locale.`,
      `Fichier: ${doc.name || 'document'}`,
      `Type: ${doc.type || 'Document'}`,
      `Taille: ${fileSizeLabel(doc.size) || 'non précisée'}`,
      `Caractères indexés: ${doc.textLength || content.length || 0}`,
      '',
      content || '[Aucun texte exploitable extrait. Utilise les métadonnées et signale cette limite.]'
    ].join('\n');
  }

  function addKnowledgeDocumentToPendingContext(doc) {
    if (!doc) return;
    const contextBlock = buildKnowledgeDocumentContextBlock(doc);
    if (!contextBlock) return;
    const alreadySelected = pendingLibraryDocumentNames.includes(doc.name);
    if (!alreadySelected) pendingLibraryDocumentNames.push(doc.name);
    pendingFileNames = Array.from(new Set([...pendingFileNames, doc.name].filter(Boolean)));
    pendingFileContext = [
      pendingFileContext,
      alreadySelected ? '' : contextBlock
    ].filter(Boolean).join('\n\n');
  }

  async function getKnowledgeDownloadBlob(doc) {
    if (!doc) return;
    const original = await getKnowledgeOriginalFile(doc);
    if (original?.blob) {
      return {
        blob: original.blob,
        filename: original.name || getKnowledgeDownloadFilename(doc)
      };
    }
    const dataUrl = getKnowledgeDownloadDataUrl(doc);
    const blob = dataUrl ? dataUrlToBlob(dataUrl) : null;
    if (blob) {
      return { blob, filename: getKnowledgeDownloadFilename(doc) };
    }
    return {
      blob: new Blob([getKnowledgeFallbackText(doc)], { type: 'text/plain;charset=utf-8' }),
      filename: `${sanitizeFilename(doc.name, 'document')}.txt`
    };
  }

  async function downloadKnowledgeDocument(doc) {
    const file = await getKnowledgeDownloadBlob(doc);
    if (file?.blob) downloadBlob(file.blob, file.filename);
  }

  // Le presse-papiers des navigateurs n'accepte que le PNG.
  async function convertImageToPng(blob) {
    if (blob.type === 'image/png') return blob;
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    canvas.getContext('2d').drawImage(bitmap, 0, 0);
    return new Promise((resolve, reject) => {
      canvas.toBlob((png) => png ? resolve(png) : reject(new Error('png_conversion_failed')), 'image/png');
    });
  }

  async function copyKnowledgeDocument(doc) {
    if (!doc) return false;
    let image = null;
    if (doc.kind === 'image') image = (await getKnowledgeDownloadBlob(doc))?.blob;
    else if (isDocumentUnreadable(doc) && doc.previewDataUrl) image = dataUrlToBlob(doc.previewDataUrl);
    if (image && window.ClipboardItem && navigator.clipboard?.write) {
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': await convertImageToPng(image) })]);
        return true;
      } catch (error) {
        assistantLog('warn', 'library_image_copy_failed', { reason: error?.message || 'clipboard_image_unavailable' });
      }
    }
    if (isDocumentUnreadable(doc)) return false;
    return copyTextToClipboard(doc.kind === 'image' ? getKnowledgeFallbackText(doc) : getLibraryDocumentText(doc));
  }

  async function shareKnowledgeDocument(doc) {
    if (!doc) return false;
    const fileData = await getKnowledgeDownloadBlob(doc);
    if (!fileData?.blob) return false;
    const { blob, filename } = fileData;
    const candidates = [new File([blob], filename, { type: blob.type || doc.mimeType || 'application/octet-stream' })];
    // Les navigateurs refusent par exemple le .md, mais acceptent le même texte en .txt.
    if (doc.kind === 'text') candidates.push(new File([blob], `${filename}.txt`, { type: 'text/plain' }));
    const file = navigator.share ? candidates.find((item) => navigator.canShare?.({ files: [item] })) : null;
    if (file) {
      try {
        await navigator.share({ title: doc.name, files: [file] });
        return true;
      } catch (error) {
        if (error?.name === 'AbortError' || error?.name === 'InvalidStateError') return false;
        assistantLog('warn', 'library_file_share_failed', { reason: error?.message || 'share_file_unavailable' });
      }
    }
    const en = currentLanguage === 'en';
    const confirmed = await showConfirmDialog({
      danger: false,
      title: en ? 'Share this document' : 'Partager ce document',
      message: en
        ? `Your browser cannot send “${doc.name}” directly. Download it, then attach it to your message.`
        : `Ton navigateur ne peut pas envoyer « ${doc.name} » directement. Télécharge-le, puis joins-le à ton message.`,
      confirmLabel: i18n.libraryDownload
    });
    if (confirmed) downloadBlob(blob, filename);
    return confirmed;
  }

  function addLibraryDocumentMessage(doc) {
    if (!doc || !messagesContainer) return null;
    const bubble = document.createElement('article');
    bubble.className = 'ai-assistant-message ai-assistant-message-bot ai-assistant-message-library-media';
    bubble.setAttribute('data-role', 'assistant');

    const card = document.createElement('div');
    card.className = 'ai-assistant-chat-media-card';

    const thumb = document.createElement('button');
    thumb.type = 'button';
    thumb.className = `ai-assistant-chat-media-thumb ai-assistant-chat-media-thumb-${doc.kind || 'document'}`;
    thumb.title = doc.name;
    renderLibraryDocumentThumb(doc, thumb);
    thumb.addEventListener('click', () => openKnowledgeDocumentPreview(doc));

    const body = document.createElement('div');
    body.className = 'ai-assistant-chat-media-body';
    const title = document.createElement('strong');
    title.textContent = doc.name;
    const meta = document.createElement('span');
    meta.textContent = getLibraryDocumentMeta(doc);
    const text = document.createElement('p');
    text.textContent = truncateText(getLibraryDocumentText(doc), 150);
    body.append(title, meta, text);

    const actions = document.createElement('div');
    actions.className = 'ai-assistant-chat-media-actions';
    [
      [i18n.libraryDownload, () => downloadKnowledgeDocument(doc)],
      [i18n.libraryCopy, async () => { if (await copyKnowledgeDocument(doc)) addMessage('bot', i18n.libraryCopied); }],
      [i18n.libraryShare, () => shareKnowledgeDocument(doc)]
    ].forEach(([label, handler]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', handler);
      actions.appendChild(button);
    });

    card.append(thumb, body, actions);
    bubble.appendChild(card);
    messagesContainer.appendChild(bubble);
    scrollConversationToBottom('smooth');
    return bubble;
  }

  function showKnowledgeDocumentInChat(doc) {
    if (!doc) return;
    setLibraryViewOpen(false);
    addLibraryDocumentMessage(doc);
    addKnowledgeDocumentToPendingContext(doc);
    const historyText = `${i18n.libraryShownInChat}: ${doc.name}\n${getLibraryDocumentMeta(doc)}`;
    chatHistory.push({ role: 'assistant', content: historyText });
    persistActiveConversation();
  }

  function openKnowledgeDocumentPreview(doc) {
    if (!doc || !mediaPreview || !mediaPreviewBody) return;
    activePreviewDocId = doc.id;
    if (mediaPreviewTitle) mediaPreviewTitle.textContent = doc.name;
    mediaPreviewBody.innerHTML = '';
    if (doc.previewDataUrl) {
      const image = document.createElement('img');
      image.src = doc.previewDataUrl;
      image.className = 'ai-assistant-media-preview-image';
      image.alt = doc.name;
      mediaPreviewBody.appendChild(image);
      if (isDocumentUnreadable(doc)) {
        const note = document.createElement('p');
        note.className = 'ai-assistant-media-preview-note';
        note.textContent = getLibraryDocumentText(doc);
        mediaPreviewBody.appendChild(note);
      }
    } else {
      const pre = document.createElement('pre');
      pre.textContent = getLibraryDocumentText(doc);
      mediaPreviewBody.appendChild(pre);
    }
    mediaPreview.hidden = false;
    mediaPreview.setAttribute('aria-hidden', 'false');
  }

  function cleanExportHtmlContent(content) {
    return String(content || '')
      .replace(/<span\s+class=["']ai-assistant-tts-segment["']>/g, '')
      .replace(/<\/span>/g, '');
  }

  // Signature officielle (kit assets/signature-dbs) : logo et police sont embarqués
  // pour que le document reste signé hors connexion.
  async function loadSignatureAssets() {
    const read = async (file) => {
      try {
        const response = await fetch(`/assets/signature-dbs/${file}`);
        if (!response.ok) return undefined;
        const blob = await response.blob();
        return await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => resolve(undefined);
          reader.readAsDataURL(blob);
        });
      } catch (error) {
        return undefined;
      }
    };
    const [logo, font] = await Promise.all([read('dbs.jpg'), read('josefin-latin.woff2')]);
    return { logo, font };
  }

  // La même signature dessinée en image (PDF et Word), aux proportions du kit.
  async function renderSignatureImage() {
    try {
      const { logo, font } = await loadSignatureAssets();
      if (!logo) return null;
      if (font && window.FontFace) {
        const face = new FontFace('DBS Signature', `url(${font})`, { weight: '300 700' });
        document.fonts.add(await face.load());
      }
      const image = new Image();
      image.src = logo;
      await image.decode();
      const em = 15.6;
      const small = em * 0.75;
      const scale = 4;
      const label = `500 ${small}px "DBS Signature", system-ui, sans-serif`;
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      context.font = label;
      const textWidth = Math.max(context.measureText('Founded &').width, context.measureText('Designed by').width);
      const logoWidth = em * 2.3333;
      const logoHeight = em * 1.75;
      const width = Math.ceil(em * 0.5833 + textWidth + em * 0.5 + logoWidth + em * 0.3333);
      const height = Math.ceil(logoHeight + em * 0.5);
      canvas.width = width * scale;
      canvas.height = height * scale;
      context.scale(scale, scale);
      context.beginPath();
      context.roundRect(0, 0, width, height, em * 0.5);
      context.fillStyle = '#0b1224';
      context.fill();
      context.font = label;
      context.fillStyle = '#a5acc2';
      context.textBaseline = 'middle';
      context.fillText('Founded &', em * 0.5833, height / 2 - small * 0.6);
      context.fillText('Designed by', em * 0.5833, height / 2 + small * 0.6);
      const x = width - em * 0.3333 - logoWidth;
      context.beginPath();
      context.roundRect(x, em * 0.25, logoWidth, logoHeight, em * 0.3333);
      context.strokeStyle = 'rgba(215,178,116,0.6)';
      context.lineWidth = 1;
      context.stroke();
      context.clip();
      const cover = Math.max(logoWidth / image.width, logoHeight / image.height);
      context.drawImage(image, x + (logoWidth - image.width * cover) / 2, em * 0.25 + (logoHeight - image.height * cover) / 2, image.width * cover, image.height * cover);
      return { dataUrl: canvas.toDataURL('image/png'), width, height };
    } catch (error) {
      console.warn('[export] signature indisponible', error instanceof Error ? error.message : error);
      return null;
    }
  }

  function getExportCredit() {
    return currentLanguage === 'en' ? 'Generated by the Digital Blue Skye AI assistant' : "Généré par l'assistant Digital Blue Skye AI";
  }

  function buildExportHtml(content, title = 'Digital Blue Skye document', options = {}) {
    // options.alreadyClean : le corps fourni provient deja de l'AST (Phase 3)
    // et ne doit PAS repasser par cleanExportHtmlContent, qui retire tous les
    // </span> (concu pour le DOM live truffe de spans TTS) et casserait les
    // spans legitimes du rendu AST (emoji, citations, coloration de code).
    // Par defaut (ancien chemin DOM live), on nettoie comme avant.
    const exportContent = options.alreadyClean ? String(content || '') : cleanExportHtmlContent(content);
    const kit = 'https://digitalblueskye.com/assets/signature-dbs';
    const signatureLogo = options.signature?.logo || `${kit}/dbs.jpg`;
    const signatureFont = options.signature?.font || `${kit}/josefin-latin.woff2`;
    const heading = String(options.heading || '').trim() || (currentLanguage === 'en' ? 'Assistant answer' : "Réponse de l'assistant");
    return `<!doctype html>
<html lang="${currentLanguage === 'en' ? 'en' : 'fr'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Google+Sans:ital,wght@0,400..700;1,400..700&display=swap" rel="stylesheet">
  <style>
    :root {
      color-scheme: dark;
      --text: #f5f0ff; --muted: #c0b8dd; --line: rgb(121 230 255 / 16%); --soft: rgb(255 255 255 / 6%);
      --accent: #79e6ff; --violet: #c8a2ff; --panel: rgb(17 20 48 / 74%);
      --grad: linear-gradient(95deg, #5d7bff, #9b5cf6 55%, #e35fd0);
      --title: "Cormorant Garamond", Gelasio, Georgia, serif;
    }
    * { box-sizing: border-box; }
    html { background: #0c0b12; }
    body { background: linear-gradient(180deg, #0b284c 0, #241049 520px, #17122c 1100px, #0c0b12 100%); color: var(--text); font: 16px/1.75 "Google Sans", Inter, system-ui, -apple-system, "Segoe UI", sans-serif; margin: 0; min-height: 100vh; padding: clamp(12px, 4vw, 48px) 12px; }
    .sheet { background: var(--panel); border: 1px solid var(--line); border-radius: 26px; box-shadow: 0 30px 90px rgb(0 0 0 / 45%); margin: 0 auto; max-width: 880px; overflow: hidden; }
    .hero { isolation: isolate; overflow: hidden; padding: clamp(24px, 6vw, 58px) clamp(20px, 6vw, 60px) clamp(28px, 5vw, 48px); position: relative; }
    .hero::before { background: radial-gradient(70% 90% at 88% 0, rgb(227 95 208 / 34%), transparent 70%), radial-gradient(60% 80% at 8% 0, rgb(93 123 255 / 42%), transparent 70%); content: ""; inset: 0; position: absolute; z-index: -2; }
    .hero::after { background: var(--grad); bottom: 0; content: ""; height: 3px; left: 0; position: absolute; right: 0; }
    .sky { height: 100%; position: absolute; right: 0; top: 0; width: min(62%, 460px); z-index: -1; }
    .brand { align-items: center; color: var(--accent); display: flex; font-size: .76rem; font-weight: 700; gap: 10px; letter-spacing: .18em; margin: 0 0 clamp(22px, 5vw, 46px); text-transform: uppercase; }
    .hero h1 { font: 700 clamp(2rem, 6vw, 3.3rem)/1.08 var(--title); margin: 0 0 14px; max-width: 17em; overflow-wrap: anywhere; text-wrap: balance; }
    .date { color: var(--muted); font-size: .9rem; margin: 0; }
    main { padding: clamp(24px, 5vw, 48px) clamp(20px, 6vw, 60px); }
    main > :first-child { margin-top: 0; }
    main > p:first-child { color: #fff; font-size: 1.14rem; }
    h1, h2, h3, h4 { line-height: 1.2; margin: 2em 0 .7em; }
    main h1, h2 { font: 700 1.85rem/1.15 var(--title); }
    h3 { align-items: center; color: var(--accent); display: flex; font-size: 1.08rem; gap: 12px; }
    h3::before { background: var(--grad); border-radius: 4px; content: ""; flex: none; height: 1.1em; width: 4px; }
    p { margin: 0 0 1em; }
    strong { color: #fff; }
    em { color: var(--violet); }
    ul, ol { margin: 0 0 1.3em; padding-left: 1.4em; }
    li { margin: .45em 0; padding-left: .25em; }
    li::marker { color: var(--accent); font-weight: 700; }
    a { color: var(--accent); overflow-wrap: anywhere; text-decoration-color: rgb(121 230 255 / 40%); text-underline-offset: 3px; }
    .ai-assistant-table-wrap { border: 1px solid var(--line); border-radius: 16px; margin: 1.5em 0; overflow-x: auto; }
    table { border-collapse: collapse; font-size: .94rem; width: 100%; }
    th, td { border-bottom: 1px solid var(--line); padding: 13px 16px; text-align: left; vertical-align: top; }
    tr:last-child td { border-bottom: 0; }
    th { background: linear-gradient(180deg, rgb(121 230 255 / 16%), rgb(155 92 246 / 14%)); font-size: .78rem; letter-spacing: .07em; text-transform: uppercase; }
    tbody tr:nth-child(even) td { background: var(--soft); }
    code, pre { background: rgb(8 10 28 / 66%); border-radius: 7px; font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace; font-size: .88em; }
    code { padding: 2px 6px; }
    pre { border: 1px solid var(--line); border-radius: 16px; overflow-x: auto; padding: 18px 20px; white-space: pre-wrap; }
    pre code { background: none; padding: 0; }
    figure { margin: 1.5em 0; }
    figcaption { color: var(--muted); font-size: .74rem; font-weight: 700; letter-spacing: .12em; margin: 0 0 6px 4px; text-transform: uppercase; }
    figure pre { margin: 0; }
    figcaption button { display: none; }
    .ai-token-keyword { color: var(--violet); }
    .ai-token-string { color: #9ff2ca; }
    .ai-token-comment { color: #98a1c4; font-style: italic; }
    .ai-token-literal, .ai-token-function { color: var(--accent); }
    blockquote { background: var(--soft); border-left: 3px solid var(--violet); border-radius: 0 14px 14px 0; color: var(--muted); margin: 1.4em 0; padding: 14px 20px; }
    .ai-source-ref { color: var(--accent); font-style: normal; font-weight: 650; }
    .ai-source-ref-doc { background: var(--soft); border: 0; border-radius: 6px; cursor: default; font: inherit; font-weight: 600; padding: .05em .42em; }
    .ai-source-ref-icon { display: inline-block; fill: currentcolor; height: .92em; margin-right: .28em; vertical-align: -.08em; width: .72em; }
    .ai-source-ref-open-indicator { display: none; }
    footer { border-top: 1px solid var(--line); color: var(--muted); display: flex; flex-wrap: wrap; font-size: .82rem; gap: 6px 16px; justify-content: space-between; padding: 18px clamp(20px, 6vw, 60px) 24px; }
    @font-face { font-family: "Josefin Sans"; font-style: normal; font-weight: 300 700; font-display: swap; size-adjust: 108%; ascent-override: 87%; src: url("${signatureFont}") format("woff2"); }
    footer { align-items: center; }
    .signature { display: inline-flex; align-items: center; gap: 0.5em; padding: 0.25em 0.3333em 0.25em 0.5833em; border: 0.5px solid rgba(215,178,116,0.12); border-radius: 0.5em; font: 500 0.975rem/1.2 "Josefin Sans", system-ui, sans-serif; color: #e8e4d8; text-decoration: none; -webkit-tap-highlight-color: transparent; -webkit-user-select: none; user-select: none; }
    .signature:focus:not(:focus-visible) { outline: none; }
    .signature small { display: block; color: #a5acc2; font-size: 0.75em; font-weight: 500; letter-spacing: 0.03em; line-height: 1.2; text-align: left; white-space: nowrap; transition: color 0.2s; }
    .signature:hover small { color: #e8e4d8; }
    .signature img { flex: none; width: 2.3333em; height: 1.75em; border-radius: 0.3333em; object-fit: cover; box-shadow: 0 0 0 0.5px rgba(215,178,116,0.45), 0 0 0.5em rgba(177,108,255,0.25); transition: transform 0.2s, box-shadow 0.2s; }
    .signature:hover img { transform: scale(1.08); box-shadow: 0 0 0 1px #d7b274, 0 0 1.3333em rgba(177,108,255,0.55); }
    @media (max-width: 560px) { .sky { opacity: .4; } }
    @page { margin: 14mm; size: A4; }
    @media print {
      .ai-token { color: inherit; }
      :root { color-scheme: light; --text: #171a3a; --muted: #5d6487; --line: #dfe2f1; --soft: #f1f2fb; --accent: #4a4fd6; --violet: #5b45d6; }
      html, body { background: #fff; }
      body { font-size: 10.5pt; min-height: 0; padding: 0; }
      .sheet { background: none; border: 0; border-radius: 0; box-shadow: none; max-width: none; overflow: visible; }
      .hero { padding: 0 0 16px; }
      .hero::before, .sky { display: none; }
      main { padding: 22px 0; }
      footer { padding: 12px 0; }
      .signature { background: #0b1224; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      main > p:first-child, strong { color: var(--text); }
      th, code, pre { background: #f1f2fb; }
      .ai-assistant-table-wrap { overflow: visible; }
      tr, pre, blockquote { break-inside: avoid; }
      h1, h2, h3 { break-after: avoid; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <header class="hero">
      <svg class="sky" viewBox="0 0 460 260" preserveAspectRatio="xMaxYMin slice" aria-hidden="true">
        <g fill="none" stroke="#79e6ff" stroke-opacity=".34" stroke-width="1"><path d="M118 62 186 38 242 84 318 58 372 112 432 80M242 84 274 150 372 112"/></g>
        <g fill="#fff"><circle cx="118" cy="62" r="2.6"/><circle cx="186" cy="38" r="1.8"/><circle cx="242" cy="84" r="3.4"/><circle cx="318" cy="58" r="2.2"/><circle cx="372" cy="112" r="3"/><circle cx="432" cy="80" r="2"/><circle cx="274" cy="150" r="2.2"/></g>
        <g fill="#fff" fill-opacity=".55"><circle cx="40" cy="30" r="1"/><circle cx="92" cy="140" r="1.3"/><circle cx="150" cy="112" r=".9"/><circle cx="208" cy="180" r="1"/><circle cx="300" cy="26" r="1.2"/><circle cx="344" cy="186" r=".9"/><circle cx="406" cy="160" r="1.3"/><circle cx="448" cy="28" r="1"/><circle cx="228" cy="22" r=".8"/></g>
        <g fill="#79e6ff" fill-opacity=".18"><circle cx="242" cy="84" r="11"/><circle cx="372" cy="112" r="10"/></g>
      </svg>
      <p class="brand">Digital Blue Skye · ${currentLanguage === 'en' ? 'AI assistant' : 'Assistant IA'}</p>
      <h1>${escapeHtml(heading)}</h1>
      <p class="date">${new Date().toLocaleDateString(currentLanguage === 'en' ? 'en-US' : 'fr-FR', { dateStyle: 'long' })}</p>
    </header>
    <main>
      ${exportContent}
    </main>
    <footer><span>${escapeHtml(getExportCredit())}</span><a class="signature" href="https://digitalblueskye.com/" target="_blank" rel="noopener author" aria-label="Founded &amp; Designed by Digital Blue Skye" title="digitalblueskye.com" draggable="false"><span><small>Founded &amp;<br>Designed by</small></span><img src="${signatureLogo}" alt="Digital Blue Skye" width="44" height="33"></a></footer>
  </div>
</body>
</html>`;
  }

  function openPrintablePdf(content, title) {
    const html = buildExportHtml(content, title);
    const printWindow = window.open('', '_blank', 'noopener,noreferrer,width=900,height=1100');
    if (!printWindow) {
      downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), `${slugifyDocumentTitle(title)}.html`);
      return;
    }
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    window.setTimeout(() => printWindow.print(), 350);
  }

  function createPdfExportElement(content, title = 'Digital Blue Skye document') {
    const wrapper = document.createElement('section');
    wrapper.className = 'ai-assistant-pdf-export';
    wrapper.innerHTML = `
      <style>
        .ai-assistant-pdf-export {
          background: #ffffff !important;
          background-image: none !important;
          box-sizing: border-box !important;
          box-shadow: none !important;
          color: #1f2140 !important;
          font-family: Arial, sans-serif;
          line-height: 1.6;
          max-width: 100%;
          overflow-wrap: break-word;
          padding: 32px 34px;
          width: 720px;
          -webkit-text-fill-color: #1f2140 !important;
        }
        .ai-assistant-pdf-export * {
          box-sizing: border-box !important;
          background-image: none !important;
          box-shadow: none !important;
          color: #1f2140 !important;
          font-family: Arial, sans-serif !important;
          opacity: 1 !important;
          text-shadow: none !important;
          -webkit-background-clip: border-box !important;
          -webkit-text-fill-color: #1f2140 !important;
        }
        .ai-assistant-pdf-export h1,
        .ai-assistant-pdf-export h2,
        .ai-assistant-pdf-export h3 {
          color: #4c4cff !important;
          line-height: 1.25;
          margin: 1.35em 0 0.55em;
          -webkit-text-fill-color: #4c4cff !important;
        }
        .ai-assistant-pdf-export p { margin: 0 0 0.9em; }
        .ai-assistant-pdf-export table {
          border-collapse: collapse;
          margin: 1em 0;
          max-width: 100%;
          table-layout: fixed;
          width: 100%;
        }
        .ai-assistant-pdf-export th,
        .ai-assistant-pdf-export td {
          border: 1px solid #d7d8ef;
          overflow-wrap: anywhere;
          padding: 8px 10px;
          text-align: left;
          vertical-align: top;
          word-break: break-word;
        }
        .ai-assistant-pdf-export th {
          background: #f0f1ff !important;
          color: #1f2140 !important;
          -webkit-text-fill-color: #1f2140 !important;
        }
        .ai-assistant-pdf-export code,
        .ai-assistant-pdf-export pre {
          background: #f6f7ff !important;
          border-radius: 6px;
          color: #1f2140 !important;
          font-family: Consolas, monospace !important;
          -webkit-text-fill-color: #1f2140 !important;
        }
        .ai-assistant-pdf-export code {
          padding: 2px 5px;
          font-family: Consolas, monospace !important;
        }
        .ai-assistant-pdf-export pre { overflow-wrap: anywhere; padding: 14px; white-space: pre-wrap; }
        .ai-assistant-pdf-export blockquote {
          border-left: 4px solid #5d5dff;
          color: #555779 !important;
          margin: 1em 0;
          padding: 0.2em 0 0.2em 1em;
          -webkit-text-fill-color: #555779 !important;
        }
        .ai-assistant-pdf-export .meta {
          border-bottom: 1px solid #d7d8ef;
          color: #6b6d8f !important;
          font-size: 0.82rem;
          margin-bottom: 28px;
          padding-bottom: 12px;
          -webkit-text-fill-color: #6b6d8f !important;
        }
        .ai-assistant-pdf-export .ai-assistant-message-actions,
        .ai-assistant-pdf-export .ai-assistant-bubble-actions-row,
        .ai-assistant-pdf-export .ai-assistant-code-copy-btn { display: none !important; }
      </style>
      <div class="meta">Digital Blue Skye AI - ${new Date().toLocaleDateString(currentLanguage === 'en' ? 'en-US' : 'fr-FR')}</div>
      ${content}
    `;
    wrapper.querySelectorAll('[class]').forEach((node) => {
      if (!node.classList.contains('meta') && !node.classList.contains('ai-assistant-pdf-export')) {
        node.removeAttribute('class');
      }
    });
    return wrapper;
  }

  function ensureHtml2PdfReady() {
    if (window.html2pdf) return Promise.resolve(window.html2pdf);
    if (html2PdfLoaderPromise) return html2PdfLoaderPromise;
    html2PdfLoaderPromise = loadExternalScript(HTML2PDF_SCRIPT_URL).then(() => {
      if (!window.html2pdf) throw new Error('html2pdf_missing');
      return window.html2pdf;
    });
    return html2PdfLoaderPromise;
  }

  async function ensureJsPdfReady() {
    let JsPdf = window.jspdf?.jsPDF || window.jsPDF;
    if (!JsPdf) {
      if (!jsPdfLoaderPromise) {
        jsPdfLoaderPromise = loadExternalScript(JSPDF_SCRIPT_URL).then(() => {
          const LoadedJsPdf = window.jspdf?.jsPDF || window.jsPDF;
          if (!LoadedJsPdf) throw new Error('jspdf_missing');
          return LoadedJsPdf;
        });
      }
      JsPdf = await jsPdfLoaderPromise;
    }
    if (!JsPdf) throw new Error('jspdf_missing');
    return JsPdf;
  }

  const SUPERSCRIPT_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const plainDigits = (value) => [...value].map((sign) => (SUPERSCRIPT_DIGITS.includes(sign) ? SUPERSCRIPT_DIGITS.indexOf(sign) : sign)).join('');

  function cleanPdfText(value) {
    return String(value || '')
      // La police du PDF n'a que ¹²³ : ailleurs (tableaux), le repère reste entre parenthèses.
      .replace(/[⁰¹²³⁴-⁹]+(?:,[⁰¹²³⁴-⁹]+)*/g, (mark) => `(${plainDigits(mark)})`)
      // Absents de la police du PDF : un seul de ces signes déforme toute sa ligne.
      .replace(/[→⇒➜]/g, '>')
      .replace(/←/g, '<')
      .replace(/≠/g, '!=')
      .replace(/≈/g, '~')
      .replace(/✓|✔/g, 'x')
      .replace(/≥/g, '>=')
      .replace(/≤/g, '<=')
      .replace(/[\p{Extended_Pictographic}\u{fe0f}\u{200d}]/gu, (sign) => (/[©®™]/.test(sign) ? sign : ''))
      .replace(/\u202f|\u00a0/g, ' ')
      .replace(/[“”]/g, '"')
      .replace(/[‘’]/g, "'")
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeLetterSpacedLineForExport(line) {
    const source = String(line || '');
    const compactSingleCharacterRuns = (value) => String(value || '').replace(
      /(^|[^\p{L}\p{N}])((?:[\p{L}\p{N}]\s+){3,}[\p{L}\p{N}])(?=$|[^\p{L}\p{N}])/gu,
      (match, prefix, sequence) => {
        const tokens = sequence.trim().split(/\s+/).filter(Boolean);
        if (tokens.length < 2 || !tokens.every((token) => /^[\p{L}\p{N}]$/u.test(token))) return match;
        return `${prefix}${tokens.join('')}`;
      }
    );
    const compactPart = (part) => {
      const tokens = part.trim().split(/\s+/).filter(Boolean);
      const meaningfulTokens = tokens.filter((token) => /[\p{L}\p{N}]/u.test(token));
      if (meaningfulTokens.length < 2) return part;
      const compactableTokens = meaningfulTokens.filter((token) => /^[([{']?[\p{L}\p{N}][\])}',.;:!?]?$/u.test(token)).length;
      if (compactableTokens !== meaningfulTokens.length) return part;
      return part
        .replace(/([([{])\s+(?=[\p{L}\p{N}])/gu, '$1')
        .replace(/\s*'\s*/g, "'")
        .replace(/(?<=[\p{L}\p{N}])\s+(?=[\p{L}\p{N}])/gu, '')
        .replace(/(?<=[\p{L}\p{N}])\s+(?=[,.;:!?])/gu, '')
        .replace(/\s+([)\]}])/g, '$1')
        .trim();
    };

    return compactSingleCharacterRuns(source
      .split(/(\s{2,})/)
      .map((part) => /\s{2,}/.test(part) ? ' ' : compactPart(part))
      .join('')
      .replace(/\s+([)\]}])/g, '$1')
      .replace(/\s+([,.;:!?])/g, '$1')
      .replace(/\s{2,}/g, ' ')
      .trim())
      .replace(/\b(20\d{2})\s+(\d{2})\s+(\d{2})\b/g, '$1-$2-$3')
      .replace(/\b(20\d{2})(\d{2})(\d{2})\b/g, '$1-$2-$3');
  }

  function normalizeDocumentExportSource(markdown) {
    return repairMarkdownTablesInText(splitInlineMarkdownTableLines(normalizeAssistantMarkdown(markdown)))
      .replace(/\r\n?/g, '\n')
      .split('\n')
      .map((line) => line.replace(/^(#{1,6})(\S)/, '$1 $2'))
      .join('\n')
      .trim();
  }

  function stripMarkdownForPdf(value) {
    const markdownFree = String(value || '')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '$1 ($2)')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1');
    return cleanPdfText(normalizeLetterSpacedLineForExport(markdownFree));
  }

  function parseMarkdownTableRowForPdf(row) {
    return parseMarkdownTableCells(row).map((cell) => stripMarkdownForPdf(cell));
  }

  // Découpe une ligne Markdown en segments stylés ; les liens gardent leur adresse.
  function parseInlineRuns(value) {
    const runs = [];
    const pattern = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|\*([^*\n]+)\*|(https?:\/\/[^\s<>()]+[^\s<>().,;:!?])/g;
    const source = String(value || '');
    let cursor = 0;
    for (const match of source.matchAll(pattern)) {
      if (match.index > cursor) runs.push({ text: source.slice(cursor, match.index) });
      if (match[1]) runs.push({ text: match[1], url: match[2] });
      else if (match[3]) match[3].split(/`([^`]+)`/).forEach((part, index) => { if (part) runs.push({ text: part, bold: true, code: index % 2 === 1 }); });
      else if (match[4]) runs.push({ text: match[4], code: true });
      else if (match[5]) runs.push({ text: match[5], italic: true });
      else runs.push({ text: match[6], url: match[6] });
      cursor = match.index + match[0].length;
    }
    if (cursor < source.length) runs.push({ text: source.slice(cursor) });
    // Les repères de source sont isolés : le PDF les dessine lui-même en exposant.
    return runs.flatMap((run) => (run.code || run.url ? [run] : run.text.split(/([⁰¹²³⁴-⁹]+(?:,[⁰¹²³⁴-⁹]+)*)/)
      .map((part, index) => (index % 2 ? { ...run, text: part, sup: true } : { ...run, text: part }))
      .filter((part) => part.text)));
  }

  function drawPdfWrappedText(doc, text, x, y, maxWidth, options = {}) {
    const fontSize = options.fontSize || 10;
    const lineHeight = options.lineHeight || fontSize * 0.48;
    // Recollage réservé aux textes à lettres espacées : ailleurs il ôterait l'espace avant « ? » et « : ».
    const source = /(?:(?<![\p{L}\p{N}])[\p{L}\p{N}] ){4,}/u.test(String(text || '')) ? normalizeLetterSpacedLineForExport(text) : String(text || '');
    if (!/[\p{L}\p{N}]/u.test(source)) return y;
    const bottom = doc.internal.pageSize.getHeight() - 18;
    const applyFont = (run) => {
      const style = run.bold || options.bold ? (run.italic || options.italic ? 'bolditalic' : 'bold') : run.italic || options.italic ? 'italic' : 'normal';
      doc.setFont(run.code ? 'courier' : 'helvetica', style);
      doc.setFontSize(run.sup ? fontSize * 0.65 : run.code ? fontSize - 0.4 : fontSize);
    };
    // Mots et espaces, chacun avec son style, mesurés dans sa propre police.
    const pieces = parseInlineRuns(source).flatMap((run) => {
      if (run.sup) return [{ ...run, text: plainDigits(run.text) }];
      const clean = cleanPdfText(` ${run.text} `.replace(/\s+/g, ' '));
      const lead = /^\s/.test(run.text) ? ' ' : '';
      const tail = /\s$/.test(run.text) ? ' ' : '';
      return (clean ? `${lead}${clean}${tail}` : ' ').split(/(\s+)/).filter(Boolean).map((word) => ({ ...run, text: word }));
    });
    // Les mots d'un même style sont écrits d'un seul tenant : mot par mot, les espaces se déforment.
    let line = [];
    let lineWidth = 0;
    let cursorY = y;
    const flush = () => {
      let cursorX = x;
      line.forEach((segment) => {
        applyFont(segment);
        const width = doc.getTextWidth(segment.text);
        doc.setTextColor(segment.url ? '#0e7490' : options.color || '#171a3a');
        doc.text(segment.text, cursorX, segment.sup ? cursorY - fontSize * 0.13 : cursorY);
        if (segment.url) doc.link(cursorX, cursorY - fontSize * 0.3, width, fontSize * 0.42, { url: segment.url });
        cursorX += width;
      });
      line = [];
      lineWidth = 0;
    };
    const newLine = () => {
      flush();
      cursorY += lineHeight;
      if (cursorY > bottom) { doc.addPage(); cursorY = 20; }
    };
    const add = (piece, width) => {
      const last = line[line.length - 1];
      if (last && last.bold === piece.bold && last.italic === piece.italic && last.code === piece.code && last.url === piece.url && last.sup === piece.sup) last.text += piece.text;
      else line.push({ ...piece });
      lineWidth += width;
    };
    pieces.forEach((piece) => {
      applyFont(piece);
      const width = doc.getTextWidth(piece.text);
      const space = /^\s+$/.test(piece.text);
      if (space && !line.length) return;
      if (lineWidth + width > maxWidth && line.length) {
        newLine();
        if (space) return;
        applyFont(piece);
      }
      if (width <= maxWidth) { add(piece, width); return; }
      // Mot plus large que la ligne (longue adresse) : coupé en morceaux.
      doc.splitTextToSize(piece.text, maxWidth).forEach((part, index) => {
        if (index) newLine();
        add({ ...piece, text: part }, maxWidth);
      });
    });
    flush();
    return cursorY + lineHeight;
  }

  function drawPdfTable(doc, rows, state) {
    const normalizedRows = normalizeMarkdownTableRows(rows);
    const cleanRows = normalizedRows ? normalizedRows.map((row) => row.map((cell) => stripMarkdownForPdf(cell))) : [];
    if (!cleanRows.length) return state.y;
    const pageHeight = doc.internal.pageSize.getHeight();
    const columnCount = Math.max(...cleanRows.map((row) => row.length));
    const weights = Array.from({ length: columnCount }, (_, columnIndex) => {
      const maxLength = Math.max(...cleanRows.map((row) => String(row[columnIndex] || '').length));
      return Math.min(Math.max(maxLength, 8), 36);
    });
    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0) || 1;
    const widths = weights.map((weight) => Math.max(24, (state.contentWidth * weight) / totalWeight));
    const widthTotal = widths.reduce((sum, width) => sum + width, 0);
    widths[widths.length - 1] += state.contentWidth - widthTotal;
    let y = state.y + 3;

    cleanRows.forEach((row, rowIndex) => {
      const filledRow = Array.from({ length: columnCount }, (_, index) => row[index] || '');
      doc.setFontSize(8.4);
      // L'adresse d'un lien ne s'affiche pas : la cellule entière devient cliquable.
      const cellLines = filledRow.map((cell, index) => doc.splitTextToSize(cell.replace(/(\S) \(https?:\/\/[^\s)]+\)/g, '$1'), widths[index] - 5));
      const rowHeight = Math.max(9, ...cellLines.map((lines) => lines.length * 4.2 + 4.5));
      if (y + rowHeight > pageHeight - state.margin) {
        doc.addPage();
        y = state.margin;
      }
      let x = state.margin;
      filledRow.forEach((cell, index) => {
        const width = widths[index];
        doc.setDrawColor('#dfe2f1');
        doc.setLineWidth(0.2);
        doc.setFillColor(rowIndex === 0 ? '#f1f2fb' : '#ffffff');
        doc.rect(x, y, width, rowHeight, 'FD');
        doc.setFont('helvetica', rowIndex === 0 ? 'bold' : 'normal');
        doc.setFontSize(8.2);
        doc.setTextColor('#171833');
        doc.text(cellLines[index], x + 2.5, y + 5.6);
        const url = cell.match(/https?:\/\/[^\s)]+/);
        if (url) doc.link(x, y, width, rowHeight, { url: url[0] });
        x += width;
      });
      y += rowHeight;
    });
    return y + 5;
  }

  // Dessine un bloc de code dans le PDF (encadre monospace) — extrait de
  // l'ancienne closure flushCodeRows pour etre reutilise par le rendu AST et
  // le rendu legacy a l'identique (memes constantes de dessin).
  function drawPdfCodeBlock(doc, codeLines, ctx) {
    const { state, margin, contentWidth } = ctx;
    const lines = String(codeLines || '').split('\n');
    doc.setFillColor('#f6f7ff');
    doc.setDrawColor('#dfe2f1');
    doc.setLineWidth(0.2);
    const wrapped = lines.flatMap((line) => doc.splitTextToSize(line || ' ', contentWidth - 8));
    const height = Math.max(12, wrapped.length * 4.2 + 7);
    ctx.addPageIfNeeded(height);
    doc.roundedRect(margin, state.y, contentWidth, height, 2, 2, 'FD');
    doc.setFont('courier', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor('#171833');
    doc.text(wrapped, margin + 4, state.y + 5.5);
    state.y += height + 5;
  }

  function drawPdfHeadingBlock(doc, level, text, ctx) {
    const { state, margin, contentWidth } = ctx;
    const lvl = Math.min(level, 3);
    const indent = lvl > 1 ? 3.5 : 0;
    if (lvl > 1) {
      state.y += 3;
      doc.setDrawColor('#4a4fd6');
      doc.setLineWidth(0.8);
      doc.line(margin, state.y - 3.8, margin, state.y + 1);
    }
    state.y = drawPdfWrappedText(doc, text, margin + indent, state.y, contentWidth - indent, {
      bold: true,
      color: lvl === 1 ? '#171a3a' : '#4a4fd6',
      fontSize: lvl === 1 ? 15.4 : lvl === 2 ? 12.4 : 10.8,
      lineHeight: lvl === 1 ? 7.2 : 6
    }) + (lvl === 1 ? 3 : 2);
  }

  function drawPdfQuoteBlock(doc, text, ctx) {
    const { state, margin, contentWidth } = ctx;
    const top = state.y - 3.5;
    const end = drawPdfWrappedText(doc, text, margin + 4, state.y, contentWidth - 4, {
      italic: true, color: '#5d6487', fontSize: 10, lineHeight: 5
    });
    doc.setDrawColor('#4a4fd6');
    doc.setLineWidth(0.8);
    if (end > top) doc.line(margin, top, margin, end - 3.5);
    state.y = end + 2;
  }

  // Rendu PDF a partir de l'AST partage (Phase 4). Reutilise exactement les
  // memes helpers de dessin que le rendu legacy (drawPdfTable,
  // drawPdfWrappedText, drawPdfCodeBlock...), seul le parsing change : l'AST
  // (parseMarkdownToBlocks) remplace l'analyse ligne-par-ligne.
  function renderPdfBlocks(doc, blocks, ctx) {
    const { state, margin, contentWidth } = ctx;
    (Array.isArray(blocks) ? blocks : []).forEach((block) => {
      ctx.addPageIfNeeded(12);
      switch (block.type) {
        case 'heading':
          drawPdfHeadingBlock(doc, block.level, block.text, ctx);
          break;
        case 'paragraph':
          state.y = drawPdfWrappedText(doc, block.text, margin, state.y, contentWidth, { fontSize: 9.6, lineHeight: 4.9 }) + 2.2;
          break;
        case 'blockquote':
          drawPdfQuoteBlock(doc, block.text, ctx);
          break;
        case 'list':
          block.items.forEach((item, index) => {
            ctx.addPageIfNeeded(10);
            const marker = block.ordered ? `${block.start + index}. ` : '• ';
            state.y = drawPdfWrappedText(doc, `${marker}${item.text}`, margin + 4, state.y, contentWidth - 4, { fontSize: 9.6, lineHeight: 4.9 }) + 1.2;
            item.details.forEach((detail) => {
              ctx.addPageIfNeeded(8);
              state.y = drawPdfWrappedText(doc, detail, margin + 8, state.y, contentWidth - 8, { fontSize: 9.4, lineHeight: 4.8 }) + 1;
            });
          });
          break;
        case 'table': {
          const rowStrings = block.rows.map((cells) => `| ${cells.join(' | ')} |`);
          state.y = drawPdfTable(doc, rowStrings, state);
          if (block.trailingParagraphs.length) {
            block.trailingParagraphs.forEach((paragraph) => {
              ctx.addPageIfNeeded(10);
              state.y = drawPdfWrappedText(doc, paragraph, margin, state.y + 5, contentWidth, { fontSize: 10, lineHeight: 4.9, color: '#171833' }) + 2;
            });
          }
          break;
        }
        case 'invalid_table':
          block.rawRows.forEach((row) => {
            const text = parseMarkdownTableCells(row).filter(Boolean).join(' — ');
            if (!text) return;
            ctx.addPageIfNeeded(8);
            state.y = drawPdfWrappedText(doc, text, margin, state.y, contentWidth, { fontSize: 9.6, lineHeight: 4.9 }) + 2.2;
          });
          break;
        case 'code':
          drawPdfCodeBlock(doc, block.code, ctx);
          break;
        default:
          break;
      }
    });
  }

  // Cree le document jsPDF + dessine l'en-tete (date + filet). Partage entre
  // le rendu AST et le rendu legacy pour garantir une mise en page identique.
  function setupPdfDoc(JsPdf, source, heading) {
    const hasWideTableForPdf = source
      .split('\n')
      .some((line) => isMarkdownTableLine(line.trim()) && parseMarkdownTableCells(line.trim()).length >= 4);
    const doc = new JsPdf({ unit: 'mm', format: 'a4', orientation: hasWideTableForPdf ? 'landscape' : 'portrait' });
    const margin = hasWideTableForPdf ? 12 : 17;
    const pageHeight = doc.internal.pageSize.getHeight();
    const contentWidth = doc.internal.pageSize.getWidth() - (margin * 2);
    const state = { margin, contentWidth, y: margin };
    const ctx = {
      state, margin, contentWidth, pageHeight,
      addPageIfNeeded(extra = 8) {
        if (state.y + extra > pageHeight - margin) { doc.addPage(); state.y = margin + 4; }
      }
    };
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor('#4a4fd6');
    doc.text('Digital Blue Skye', margin, state.y + 2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor('#5d6487');
    doc.text(new Date().toLocaleDateString(currentLanguage === 'en' ? 'en-US' : 'fr-FR', { dateStyle: 'long' }), margin + contentWidth, state.y + 2, { align: 'right' });
    state.y += 6;
    doc.setDrawColor('#4a4fd6');
    doc.setLineWidth(0.5);
    doc.line(margin, state.y, margin + contentWidth, state.y);
    state.y += 11;
    if (heading) {
      state.y = drawPdfWrappedText(doc, heading, margin, state.y + 1, contentWidth, { bold: true, fontSize: 18, lineHeight: 8 }) + 2;
    }
    return { doc, ctx };
  }

  // Ancien rendu PDF ligne-par-ligne (fallback Phase 4) — logique inchangee,
  // simplement extraite dans une fonction qui prend un doc deja initialise.
  function fillPdfBodyLegacy(doc, ctx, source) {
    const { state, margin, contentWidth } = ctx;
    let tableRows = [];
    let codeRows = [];
    let inCode = false;
    function flushTableRows() {
      if (!tableRows.length) return;
      const block = normalizeMarkdownTableBlock(tableRows);
      state.y = drawPdfTable(doc, tableRows, state);
      if (block?.trailingParagraphs?.length) {
        block.trailingParagraphs.forEach((paragraph) => {
          ctx.addPageIfNeeded(10);
          state.y = drawPdfWrappedText(doc, paragraph, margin, state.y + 5, contentWidth, { fontSize: 10, lineHeight: 4.9, color: '#171833' }) + 2;
        });
      }
      tableRows = [];
    }
    function flushCodeRows() {
      if (!codeRows.length) return;
      drawPdfCodeBlock(doc, codeRows.join('\n'), ctx);
      codeRows = [];
    }
    const lines = source ? source.split('\n') : ['Digital Blue Skye document'];
    lines.forEach((rawLine) => {
      const line = rawLine.trimEnd();
      const trimmed = line.trim();
      if (/^```/.test(trimmed)) {
        flushTableRows();
        if (inCode) flushCodeRows();
        inCode = !inCode;
        return;
      }
      if (inCode) { codeRows.push(line); return; }
      if (isMarkdownTableLine(trimmed)) { tableRows.push(trimmed); return; }
      flushTableRows();
      if (!trimmed || /^[-*_]{3,}$/.test(trimmed)) { state.y += 2; return; }
      const heading = trimmed.match(/^(#{1,6})\s*(.+)$/);
      const bullet = trimmed.match(/^[-*]\s+(.+)$/);
      const ordered = trimmed.match(/^(\d+)[.)]\s+(.+)$/);
      ctx.addPageIfNeeded(12);
      if (heading) {
        drawPdfHeadingBlock(doc, heading[1].length, heading[2].replace(/^#+\s*/, '').trim(), ctx);
        return;
      }
      if (bullet) {
        state.y = drawPdfWrappedText(doc, `• ${bullet[1]}`, margin + 4, state.y, contentWidth - 4, { fontSize: 9.6, lineHeight: 4.9 }) + 1.2;
        return;
      }
      if (ordered) {
        state.y = drawPdfWrappedText(doc, `${ordered[1]}. ${ordered[2]}`, margin + 4, state.y, contentWidth - 4, { fontSize: 9.6, lineHeight: 4.9 }) + 1.2;
        return;
      }
      if (trimmed.startsWith('> ')) {
        drawPdfQuoteBlock(doc, trimmed.slice(2), ctx);
        return;
      }
      state.y = drawPdfWrappedText(doc, trimmed, margin, state.y, contentWidth, { fontSize: 9.6, lineHeight: 4.9 }) + 2.2;
    });
    flushTableRows();
    flushCodeRows();
  }

  async function downloadPdfDocument(markdown, title, citationContext, heading) {
    const filename = `${slugifyDocumentTitle(title)}.pdf`;
    const numberedMarkdown = AI_MARKDOWN_AST_PHASE4_ENABLED
      ? applyCitationNumberingForExport(markdown, citationContext)
      : markdown;
    const source = normalizeDocumentExportSource(numberedMarkdown);
    try {
      const JsPdf = await ensureJsPdfReady();
      let built = null;
      if (AI_MARKDOWN_AST_PHASE4_ENABLED) {
        // Tente l'AST dans un document neuf ; en cas d'erreur, on repart d'un
        // document vierge pour le rendu legacy (jamais de contenu duplique).
        try {
          const astDoc = setupPdfDoc(JsPdf, source, heading);
          renderPdfBlocks(astDoc.doc, parseMarkdownToBlocks(numberedMarkdown), astDoc.ctx);
          built = astDoc.doc;
        } catch (astError) {
          console.warn('[markdown-ast] Phase 4 PDF : repli sur l\'ancien export ligne-par-ligne', astError instanceof Error ? astError.message : astError);
          built = null;
        }
      }
      if (!built) {
        const legacyDoc = setupPdfDoc(JsPdf, source, heading);
        fillPdfBodyLegacy(legacyDoc.doc, legacyDoc.ctx, source);
        built = legacyDoc.doc;
      }
      const signature = await renderSignatureImage();
      const pages = built.getNumberOfPages();
      for (let page = 1; page <= pages; page += 1) {
        built.setPage(page);
        const width = built.internal.pageSize.getWidth();
        const height = built.internal.pageSize.getHeight();
        built.setFont('helvetica', 'normal');
        built.setFontSize(8);
        built.setTextColor('#5d6487');
        built.textWithLink(getExportCredit(), 17, height - 9, { url: 'https://digitalblueskye.com' });
        if (!signature) {
          built.text(`${page} / ${pages}`, width - 17, height - 9, { align: 'right' });
          continue;
        }
        built.text(`${page} / ${pages}`, width / 2, height - 9, { align: 'center' });
        const imageHeight = 8;
        const imageWidth = (signature.width / signature.height) * imageHeight;
        built.addImage(signature.dataUrl, 'PNG', width - 17 - imageWidth, height - 13, imageWidth, imageHeight, 'signature', 'FAST');
        built.link(width - 17 - imageWidth, height - 13, imageWidth, imageHeight, { url: 'https://digitalblueskye.com/' });
      }
      built.save(filename);
      const blob = built.output('blob');
      lastDownload = { filename, size: blob.size, blob };
    } catch (error) {
      openPrintablePdf(formatBotMessageHtml(source), title);
    }
  }

  function escapeXml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  // Adresses des liens du document Word en cours, déclarées ensuite dans ses relations.
  let docxLinks = [];

  function buildDocxTextRun(text, options = {}) {
    const props = [];
    if (options.bold) props.push('<w:b/>');
    if (options.italic) props.push('<w:i/>');
    if (options.code) props.push('<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/><w:sz w:val="20"/>');
    if (options.size && !options.code) props.push(`<w:sz w:val="${options.size}"/>`);
    if (options.color) props.push(`<w:color w:val="${options.color}"/>`);
    if (options.underline) props.push('<w:u w:val="single"/>');
    const properties = props.length ? `<w:rPr>${props.join('')}</w:rPr>` : '';
    return `<w:r>${properties}<w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r>`;
  }

  function buildDocxRuns(text, baseOptions = {}) {
    const runs = parseInlineRuns(text).map((run) => {
      const options = { ...baseOptions, bold: baseOptions.bold || run.bold, italic: baseOptions.italic || run.italic, code: baseOptions.code || run.code };
      if (!run.url) return buildDocxTextRun(run.text, options);
      docxLinks.push(run.url);
      return `<w:hyperlink r:id="rIdLink${docxLinks.length}">${buildDocxTextRun(run.text, { ...options, color: '0E7490', underline: true })}</w:hyperlink>`;
    });
    return runs.length ? runs.join('') : buildDocxTextRun('', baseOptions);
  }

  function buildDocxParagraph(text, options = {}) {
    const pProps = [];
    const rOptions = { bold: !!options.bold };
    if (options.compact) rOptions.size = 19;
    if (options.heading) {
      const level = Math.min(Math.max(options.heading, 1), 3);
      pProps.push(`<w:pStyle w:val="Heading${level}"/>`);
    } else if (options.bullet || options.ordered) {
      pProps.push('<w:spacing w:before="80" w:after="80"/>');
      pProps.push('<w:ind w:left="720" w:hanging="360"/>');
    } else if (options.quote) {
      pProps.push('<w:spacing w:before="120" w:after="120"/>');
      pProps.push('<w:ind w:left="520"/>');
      pProps.push('<w:pBdr><w:left w:val="single" w:sz="12" w:space="8" w:color="4A4FD6"/></w:pBdr>');
      rOptions.italic = true;
      rOptions.color = '5D6487';
    } else if (options.code) {
      pProps.push('<w:spacing w:before="80" w:after="80"/>');
      pProps.push('<w:shd w:val="clear" w:fill="F1F2FB"/>');
      rOptions.code = true;
    } else if (options.compact) {
      pProps.push('<w:spacing w:before="40" w:after="40" w:line="240" w:lineRule="auto"/>');
    } else {
      pProps.push('<w:spacing w:after="140"/>');
    }
    const prefix = options.bullet ? '• ' : options.ordered ? `${options.ordered}. ` : '';
    return `<w:p>${pProps.length ? `<w:pPr>${pProps.join('')}</w:pPr>` : ''}${buildDocxRuns(`${prefix}${text}`, rOptions)}</w:p>`;
  }

  function parseMarkdownTableRow(row) {
    return parseMarkdownTableCells(row);
  }

  function buildDocxTable(rows) {
    const cleanRows = normalizeMarkdownTableRows(rows) || [];
    if (!cleanRows.length) return '';
    const columnCount = Math.max(...cleanRows.map((row) => row.length));
    const usableWidth = 9000;
    const weights = Array.from({ length: columnCount }, (_, columnIndex) => {
      const maxLength = Math.max(...cleanRows.map((row) => String(row[columnIndex] || '').length));
      return Math.min(Math.max(maxLength, 8), 34);
    });
    const weightTotal = weights.reduce((sum, weight) => sum + weight, 0) || 1;
    const widths = weights.map((weight, index) => {
      const minWidth = columnCount >= 4 ? 1550 : 1900;
      const raw = Math.round((usableWidth * weight) / weightTotal);
      if (index === weights.length - 1) {
        const usedWidth = weights.slice(0, -1).reduce((sum, _, usedIndex) => {
          const usedRaw = Math.round((usableWidth * weights[usedIndex]) / weightTotal);
          return sum + Math.max(minWidth, usedRaw);
        }, 0);
        return Math.max(minWidth, usableWidth - usedWidth);
      }
      return Math.max(minWidth, raw);
    });
    const normalizedTotal = widths.reduce((sum, width) => sum + width, 0);
    if (normalizedTotal > usableWidth) {
      const ratio = usableWidth / normalizedTotal;
      widths.forEach((width, index) => { widths[index] = Math.floor(width * ratio); });
      widths[widths.length - 1] += usableWidth - widths.reduce((sum, width) => sum + width, 0);
    }
    const borders = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV']
      .map((border) => `<w:${border} w:val="single" w:sz="6" w:space="0" w:color="DFE2F1"/>`).join('');
    const grid = widths.map((width) => `<w:gridCol w:w="${width}"/>`).join('');
    const tableRows = cleanRows.map((row, rowIndex) => {
      const filledRow = Array.from({ length: columnCount }, (_, index) => row[index] || '');
      const cells = filledRow.map((cell, columnIndex) => {
        const shade = rowIndex === 0 ? '<w:shd w:val="clear" w:fill="F1F2FB"/>' : '';
        const verticalAlign = '<w:vAlign w:val="center"/>';
        return `<w:tc><w:tcPr><w:tcW w:w="${widths[columnIndex]}" w:type="dxa"/>${shade}${verticalAlign}</w:tcPr>${buildDocxParagraph(cell, { bold: rowIndex === 0, compact: true })}</w:tc>`;
      }).join('');
      return `<w:tr>${cells}</w:tr>`;
    }).join('');
    return `<w:tbl><w:tblPr><w:tblW w:w="${usableWidth}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblInd w:w="0" w:type="dxa"/><w:tblBorders>${borders}</w:tblBorders><w:tblCellMar><w:top w:w="120" w:type="dxa"/><w:left w:w="140" w:type="dxa"/><w:bottom w:w="120" w:type="dxa"/><w:right w:w="140" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${grid}</w:tblGrid>${tableRows}</w:tbl>`;
  }

  // Rendu DOCX a partir de l'AST partage (Phase 4). Reutilise exactement les
  // memes constructeurs OOXML (buildDocxParagraph, buildDocxTable...), seul le
  // parsing change : l'AST remplace l'analyse ligne-par-ligne.
  function renderDocxBlocks(astBlocks) {
    const out = [];
    (Array.isArray(astBlocks) ? astBlocks : []).forEach((block) => {
      switch (block.type) {
        case 'heading':
          out.push(buildDocxParagraph(block.text, { heading: Math.min(block.level, 3) }));
          break;
        case 'paragraph':
          out.push(buildDocxParagraph(block.text));
          break;
        case 'blockquote':
          out.push(buildDocxParagraph(block.text, { quote: true }));
          break;
        case 'list':
          block.items.forEach((item, index) => {
            if (block.ordered) out.push(buildDocxParagraph(item.text, { ordered: block.start + index }));
            else out.push(buildDocxParagraph(item.text, { bullet: true }));
            item.details.forEach((detail) => out.push(buildDocxParagraph(detail)));
          });
          break;
        case 'table': {
          const rowStrings = block.rows.map((cells) => `| ${cells.join(' | ')} |`);
          out.push(buildDocxTable(rowStrings));
          block.trailingParagraphs.forEach((paragraph) => out.push(buildDocxParagraph(paragraph)));
          break;
        }
        case 'invalid_table':
          block.rawRows.forEach((row) => {
            const text = parseMarkdownTableCells(row).filter(Boolean).join(' — ');
            if (text) out.push(buildDocxParagraph(text));
          });
          break;
        case 'code':
          String(block.code || '').split('\n').forEach((line) => out.push(buildDocxParagraph(line || ' ', { code: true })));
          break;
        default:
          break;
      }
    });
    return out;
  }

  // Ancien rendu DOCX ligne-par-ligne (fallback Phase 4) — logique inchangee,
  // extraite dans une fonction renvoyant le tableau de blocs OOXML.
  function buildDocxBlocksLegacy(source) {
    const lines = source ? source.split('\n') : ['Digital Blue Skye document'];
    const blocks = [];
    let tableRows = [];
    let codeRows = [];
    let inCode = false;
    let orderedIndex = 1;
    function flushTableRows() {
      if (tableRows.length) {
        const block = normalizeMarkdownTableBlock(tableRows);
        blocks.push(buildDocxTable(tableRows));
        if (block?.trailingParagraphs?.length) {
          block.trailingParagraphs.forEach((paragraph) => blocks.push(buildDocxParagraph(paragraph)));
        }
        tableRows = [];
      }
    }
    function flushCodeRows() {
      if (codeRows.length) {
        codeRows.join('\n').split('\n').forEach((line) => blocks.push(buildDocxParagraph(line || ' ', { code: true })));
        codeRows = [];
      }
    }
    lines.forEach((rawLine) => {
      const line = rawLine.trimEnd();
      if (/^```/.test(line.trim())) {
        flushTableRows();
        if (inCode) flushCodeRows();
        inCode = !inCode;
        return;
      }
      if (inCode) { codeRows.push(line); return; }
      if (isMarkdownTableLine(line.trim())) { tableRows.push(line.trim()); return; }
      flushTableRows();
      const trimmed = line.trim();
      if (!trimmed || /^[-*_]{3,}$/.test(trimmed)) return;
      const heading = trimmed.match(/^(#{1,6})\s*(.+)$/);
      if (heading) {
        orderedIndex = 1;
        blocks.push(buildDocxParagraph(heading[2].replace(/^#+\s*/, '').trim(), { heading: Math.min(heading[1].length, 3) }));
        return;
      }
      const bullet = trimmed.match(/^[-*]\s+(.+)$/);
      if (bullet) {
        orderedIndex = 1;
        blocks.push(buildDocxParagraph(bullet[1], { bullet: true }));
        return;
      }
      const ordered = trimmed.match(/^\d+[.)]\s+(.+)$/);
      if (ordered) {
        blocks.push(buildDocxParagraph(ordered[1], { ordered: orderedIndex }));
        orderedIndex += 1;
        return;
      }
      if (trimmed.startsWith('> ')) {
        orderedIndex = 1;
        blocks.push(buildDocxParagraph(trimmed.slice(2), { quote: true }));
        return;
      }
      orderedIndex = 1;
      blocks.push(buildDocxParagraph(trimmed));
    });
    flushTableRows();
    flushCodeRows();
    return blocks;
  }

  function buildDocxDocumentXml(markdown, citationContext, heading) {
    const numberedMarkdown = AI_MARKDOWN_AST_PHASE4_ENABLED
      ? applyCitationNumberingForExport(markdown, citationContext)
      : markdown;
    const source = normalizeDocumentExportSource(numberedMarkdown);
    docxLinks = [];
    let blocks = null;
    if (AI_MARKDOWN_AST_PHASE4_ENABLED) {
      try {
        blocks = renderDocxBlocks(parseMarkdownToBlocks(numberedMarkdown));
        if (!blocks.length && source.trim()) throw new Error('docx_ast_empty_for_non_empty_source');
      } catch (astError) {
        console.warn('[markdown-ast] Phase 4 DOCX : repli sur l\'ancien export ligne-par-ligne', astError instanceof Error ? astError.message : astError);
        docxLinks = [];
        blocks = null;
      }
    }
    if (!blocks) blocks = buildDocxBlocksLegacy(source);
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    <w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="12" w:space="8" w:color="4A4FD6"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="9638"/></w:tabs><w:spacing w:after="360"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="4A4FD6"/><w:sz w:val="28"/></w:rPr><w:t>Digital Blue Skye</w:t></w:r><w:r><w:rPr><w:color w:val="5D6487"/><w:sz w:val="17"/></w:rPr><w:tab/><w:t>${escapeXml(new Date().toLocaleDateString(currentLanguage === 'en' ? 'en-US' : 'fr-FR', { dateStyle: 'long' }))}</w:t></w:r></w:p>
    ${heading ? `<w:p><w:pPr><w:pStyle w:val="Title"/></w:pPr>${buildDocxTextRun(heading)}</w:p>` : ''}
    ${blocks.filter(Boolean).join('')}
    <w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr>
  </w:body>
</w:document>`;
  }

  function makeCrcTable() {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i += 1) {
      let c = i;
      for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[i] = c >>> 0;
    }
    return table;
  }

  const crcTable = makeCrcTable();

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i += 1) crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }

  function writeUint16(bytes, offset, value) {
    bytes[offset] = value & 0xff;
    bytes[offset + 1] = (value >>> 8) & 0xff;
  }

  function writeUint32(bytes, offset, value) {
    bytes[offset] = value & 0xff;
    bytes[offset + 1] = (value >>> 8) & 0xff;
    bytes[offset + 2] = (value >>> 16) & 0xff;
    bytes[offset + 3] = (value >>> 24) & 0xff;
  }

  function createZip(files) {
    const encoder = new TextEncoder();
    const localParts = [], centralParts = [];
    let offset = 0;
    const now = new Date();
    const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2);
    const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    files.forEach((file) => {
      const nameBytes = encoder.encode(file.name);
      const dataBytes = typeof file.content === 'string' ? encoder.encode(file.content) : file.content;
      const crc = crc32(dataBytes);
      const local = new Uint8Array(30 + nameBytes.length + dataBytes.length);
      writeUint32(local, 0, 0x04034b50);
      writeUint16(local, 4, 20);
      writeUint16(local, 10, dosTime);
      writeUint16(local, 12, dosDate);
      writeUint32(local, 14, crc);
      writeUint32(local, 18, dataBytes.length);
      writeUint32(local, 22, dataBytes.length);
      writeUint16(local, 26, nameBytes.length);
      local.set(nameBytes, 30);
      local.set(dataBytes, 30 + nameBytes.length);
      localParts.push(local);

      const central = new Uint8Array(46 + nameBytes.length);
      writeUint32(central, 0, 0x02014b50);
      writeUint16(central, 4, 20);
      writeUint16(central, 6, 20);
      writeUint16(central, 12, dosTime);
      writeUint16(central, 14, dosDate);
      writeUint32(central, 16, crc);
      writeUint32(central, 20, dataBytes.length);
      writeUint32(central, 24, dataBytes.length);
      writeUint16(central, 28, nameBytes.length);
      writeUint32(central, 42, offset);
      central.set(nameBytes, 46);
      centralParts.push(central);
      offset += local.length;
    });
    const centralOffset = offset;
    const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
    const end = new Uint8Array(22);
    writeUint32(end, 0, 0x06054b50);
    writeUint16(end, 8, files.length);
    writeUint16(end, 10, files.length);
    writeUint32(end, 12, centralSize);
    writeUint32(end, 16, centralOffset);
    return new Blob([...localParts, ...centralParts, end], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }

  function buildDocxStylesXml() {
    const heading = (level, size, color) => `<w:style w:type="paragraph" w:styleId="Heading${level}"><w:name w:val="heading ${level}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="${level === 1 ? 360 : 280}" w:after="140"/><w:outlineLvl w:val="${level - 1}"/></w:pPr><w:rPr><w:b/><w:color w:val="${color}"/><w:sz w:val="${size}"/></w:rPr></w:style>`;
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:color w:val="171A3A"/><w:sz w:val="21"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:line="288" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:after="280"/></w:pPr><w:rPr><w:b/><w:sz w:val="44"/></w:rPr></w:style>${heading(1, 34, '171A3A')}${heading(2, 28, '171A3A')}${heading(3, 24, '4A4FD6')}</w:styles>`;
  }

  // Pied de page Word : la signature, alignée à droite et cliquable.
  function buildDocxSignatureParts(signature) {
    const base = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const cx = Math.round(signature.width * 9525);
    const cy = Math.round(signature.height * 9525);
    const footer = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="${base}" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:p><w:pPr><w:tabs><w:tab w:val="right" w:pos="9638"/></w:tabs></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:color w:val="5D6487"/><w:position w:val="10"/><w:sz w:val="16"/></w:rPr><w:t>${escapeXml(getExportCredit())}</w:t></w:r><w:r><w:tab/><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="1" name="Signature" descr="Founded &amp; Designed by Digital Blue Skye"><a:hlinkClick r:id="rIdSite"/></wp:docPr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="1" name="signature.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdLogo"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p></w:ftr>`;
    const rels = `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdLogo" Type="${base}/image" Target="media/signature.png"/><Relationship Id="rIdSite" Type="${base}/hyperlink" Target="https://digitalblueskye.com/" TargetMode="External"/></Relationships>`;
    const png = Uint8Array.from(atob(signature.dataUrl.split(',')[1]), (char) => char.charCodeAt(0));
    return [
      { name: 'word/footer1.xml', content: footer },
      { name: 'word/_rels/footer1.xml.rels', content: rels },
      { name: 'word/media/signature.png', content: png }
    ];
  }

  function buildDocxBlob(markdown, citationContext, signature, heading) {
    let documentXml = buildDocxDocumentXml(markdown, citationContext, heading);
    if (signature) documentXml = documentXml.replace('<w:sectPr>', '<w:sectPr><w:footerReference w:type="default" r:id="rIdFooter"/>');
    const base = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const links = docxLinks.map((url, index) => `<Relationship Id="rIdLink${index + 1}" Type="${base}/hyperlink" Target="${escapeXml(url)}" TargetMode="External"/>`).join('');
    return createZip([
      { name: '[Content_Types].xml', content: '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' + (signature ? '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>' : '') + '</Types>' },
      { name: '_rels/.rels', content: `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${base}/officeDocument" Target="word/document.xml"/></Relationships>` },
      { name: 'word/_rels/document.xml.rels', content: `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${base}/styles" Target="styles.xml"/>${signature ? `<Relationship Id="rIdFooter" Type="${base}/footer" Target="footer1.xml"/>` : ''}${links}</Relationships>` },
      { name: 'word/styles.xml', content: buildDocxStylesXml() },
      { name: 'word/document.xml', content: documentXml },
      ...(signature ? buildDocxSignatureParts(signature) : [])
    ]);
  }

  // Self-test Phase 4 (local, non bloquant). Le PDF depend de jsPDF (non
  // verifiable hors navigateur) ; on valide donc en local la generation DOCX
  // via l'AST : XML non vide, bien forme (balises <w:p>/<w:tbl> equilibrees au
  // niveau du nombre d'ouvertures/fermetures), pour chaque type de bloc.
  function selfTestMarkdownAstPhase4() {
    const fixtures = [
      'Réponse courte avec accents : café, élève, hôtel.',
      '## Titre\n\nParagraphe **gras** et `code inline`.\n\n### Sous-titre\n\nFin.',
      '1. Premier\n2. Deuxième\n3. Troisième',
      '- Puce A\n- Puce B',
      '| A | B |\n| --- | --- |\n| 1 | 2 |',
      '> Une citation.',
      '```js\nconst x = 1;\n```',
      'Texte.\n\n### Sources utilisées\n- [S1] Document A — md — chunk 1',
      'Citation projet [S1] et web [1].'
    ];
    const problems = [];
    fixtures.forEach((fixture, index) => {
      try {
        const xml = buildDocxDocumentXml(fixture, { ragSources: [{ id: 1, documentName: 'Document A' }] });
        if (!/<w:body>/.test(xml) || !/<\/w:document>/.test(xml)) throw new Error('xml_structure_invalide');
        const opens = (xml.match(/<w:p>/g) || []).length + (xml.match(/<w:p\s/g) || []).length;
        const closes = (xml.match(/<\/w:p>/g) || []).length;
        if (opens !== closes) throw new Error(`w:p desequilibre (${opens} vs ${closes})`);
      } catch (error) {
        problems.push({ index, fixture, error: error instanceof Error ? error.message : String(error) });
      }
    });
    if (problems.length) {
      console.warn('[markdown-ast] Phase 4 : problemes de generation DOCX (non bloquant) :', problems);
    } else {
      console.info('[markdown-ast] Phase 4 : generation DOCX via AST valide sur', fixtures.length, 'fixtures.');
    }
    return problems;
  }

  if (AI_MARKDOWN_AST_IS_LOCAL) {
    try { selfTestMarkdownAstPhase4(); } catch (error) { /* jamais bloquant */ }
    if (AI_MARKDOWN_AST_PHASE4_ENABLED) {
      console.info('[markdown-ast] Phase 4 active : PDF/DOCX utilisent l\'AST partagé');
    }
  }

  function refreshBubbleActionLabels() {
    const copyButtons = messagesContainer.querySelectorAll('.ai-assistant-copy-btn');
    copyButtons.forEach((button) => {
      const isCopied = button.dataset.state === 'copied';
      const label = isCopied ? i18n.copied : i18n.copy;
      button.title = label;
      button.setAttribute('aria-label', label);
    });
    messagesContainer.querySelectorAll('.ai-assistant-block-copy').forEach(setBlockCopyLabel);
    messagesContainer.querySelectorAll('.ai-assistant-table-figure').forEach((figure) => { figure.dataset.label = tableLabel(); });
  }

  const tableLabel = () => (currentLanguage === 'en' ? 'Table' : 'Tableau');

  // Le libelle visible passe par data-label (CSS) : il ne s'ajoute ni au texte exporte ni a la lecture vocale.
  function setBlockCopyLabel(button) {
    const label = button.dataset.state === 'copied' ? i18n.copied : i18n.copy;
    button.dataset.label = label;
    button.title = label;
    button.setAttribute('aria-label', label);
  }

  function createBlockCopyButton(className, copy) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `ai-assistant-block-copy ${className}`;
    button.innerHTML = '<svg class="sky-ico" viewBox="0 0 24 24" aria-hidden="true"><path class="is-idle" d="M9 9h11v11H9zM5 15H4V4h11v1"/><path class="is-done" d="m5 13 4 4L19 7"/></svg>';
    setBlockCopyLabel(button);
    button.addEventListener('click', async () => {
      if (!await copy()) return;
      button.dataset.state = 'copied';
      setBlockCopyLabel(button);
      setTimeout(() => {
        button.dataset.state = '';
        setBlockCopyLabel(button);
      }, 1400);
    });
    return button;
  }

  function enhanceCodeBlocks(root) {
    if (!root) return;
    const codeBlocks = root.querySelectorAll('.ai-assistant-code-block');
    codeBlocks.forEach((block) => {
      if (block.querySelector('.ai-assistant-code-copy-btn')) return;
      const caption = block.querySelector('figcaption');
      const code = block.querySelector('pre code');
      if (!caption || !code) return;
      const language = caption.textContent.trim();
      caption.textContent = window.DBSCode?.label(language) || language;
      caption.appendChild(createBlockCopyButton('ai-assistant-code-copy-btn', () => copyTextToClipboard(code.innerText || code.textContent || '')));
    });
  }

  // Ajoute un bouton de copie discret sur chaque tableau rendu. La copie produit
  // du TSV (cellules separees par des tabulations, lignes par des retours) qui se
  // colle proprement dans un tableur ou un document.
  function enhanceTables(root) {
    if (!root) return;
    const wraps = root.querySelectorAll('.ai-assistant-table-wrap');
    wraps.forEach((wrap) => {
      // Si le tableau est déjà entouré de son enveloppe, on ne refait rien.
      if (wrap.parentElement && wrap.parentElement.classList.contains('ai-assistant-table-figure')) return;
      const table = wrap.querySelector('table');
      if (!table) return;

      // Enveloppe NON scrollable autour du tableau : le bouton copier y est ancré
      // pour rester fixe en haut à droite et ne plus défiler avec le tableau.
      const figure = document.createElement('div');
      figure.className = 'ai-assistant-table-figure';
      wrap.parentNode.insertBefore(figure, wrap);
      figure.appendChild(wrap);

      figure.dataset.label = tableLabel();
      figure.appendChild(createBlockCopyButton('ai-assistant-table-copy-btn', () => copyTableToClipboard(table)));

      // Les colonnes de chiffres s'alignent a droite, comme dans un tableur.
      const rows = Array.from(table.rows).slice(1);
      Array.from(table.rows[0]?.cells || []).forEach((_, column) => {
        const values = rows.map((row) => row.cells[column]?.textContent.trim() || '');
        const isNumeric = column > 0 && values.some((value) => /\d/.test(value))
          && values.every((value) => /^[~<>≤≥≈+−–—-]?[\s\d.,]*(?:[%€$£]|[kKM]?€)?$/.test(value) || /^[$€£]\s?[\d.,]+$/.test(value));
        if (isNumeric) Array.from(table.rows).forEach((row) => row.cells[column]?.classList.add('is-numeric'));
      });
    });
  }

  // Régénère la dernière réponse : retire la réponse assistant de
  // l'historique (le modèle repart donc du dernier message utilisateur sans
  // voir sa propre réponse précédente), supprime la bulle et relance askAI.
  function regenerateLastAssistantReply(bubble) {
    if (activeAssistantRequestController) return; // une requête est déjà en cours
    const lastUserIndex = chatHistory.map((entry) => entry.role).lastIndexOf('user');
    if (lastUserIndex === -1) return; // rien à régénérer (message d'accueil...)
    const lastUserEntry = chatHistory[lastUserIndex];
    const userText = String(lastUserEntry.content || '').trim();
    if (!userText) return;
    // Le contexte de fichiers/pièces jointes d'origine n'est pas conservé
    // dans l'historique : régénérer un tour « fichiers joints » enverrait le
    // texte-placeholder sans les données — on refuse explicitement.
    if (lastUserEntry.hadAttachments) {
      addMessage('bot', i18n.regenerateWithFilesUnavailable);
      return;
    }
    // Coupe la lecture vocale de la réponse qu'on supprime (même séquence
    // que le toggle TTS), sinon l'audio continue de narrer un contenu absent.
    try {
      speechTrackingToken += 1;
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      clearSpeechTrackingVisual();
    } catch (_) { /* jamais bloquant */ }
    chatHistory.splice(lastUserIndex + 1);
    persistActiveConversation();
    // Bulle "second avis" (comparaison multi-modele) associee a cette
    // reponse, si presente — cf. botBubble._altBubble dans askAI(). Sans ce
    // nettoyage, elle resterait affichee dans le DOM apres regeneration.
    if (bubble._altBubble) bubble._altBubble.remove();
    bubble.remove();
    // Même tri qu'à l'envoi : « cherche la suite » après des mails repart en mission.
    chooseAgent(userText, false, false).then((useAgent) => {
      if (useAgent === null) return;
      if (useAgent) askAgent(userText);
      else askAI(userText);
    });
  }

  // Pose le bouton « Régénérer » sur une bulle assistant. À n'appeler QUE
  // pour les bulles correspondant à une vraie entrée assistant de
  // chatHistory (réponse ou message d'erreur d'askAI, bulles restaurées de
  // l'historique) — jamais sur les notices système (« Fichier prêt... »),
  // qui ne sont pas dans l'historique : régénérer depuis une notice
  // désynchroniserait le DOM et l'historique persisté. La visibilité reste
  // pilotée par CSS (:last-child) : seul le dernier élément du fil l'affiche.
  // Rangee unique d'actions en pied de bulle : Regenerer a gauche, exports
  // (MD/HTML/PDF/DOCX) a droite, aux deux extremites (justify-content:
  // space-between en CSS). markBubbleRegenerable et enhanceBotBubble
  // peuplent chacun leur cote independamment et dans un ordre variable selon
  // le chemin (nouvelle reponse vs restauration d'historique) : cette
  // fonction cree la rangee au premier appel, quel qu'il soit, et la
  // reutilise ensuite.
  function getOrCreateBubbleActionsRow(bubble) {
    let row = bubble.querySelector(':scope > .ai-assistant-bubble-actions-row');
    if (!row) {
      row = document.createElement('div');
      row.className = 'ai-assistant-bubble-actions-row';
      row.innerHTML = '<div class="ai-assistant-bubble-actions-left"></div><div class="ai-assistant-bubble-actions-right"></div>';
      bubble.appendChild(row);
    }
    return row;
  }

  // Sous la réponse : « Claude Sonnet 5.6 · 29 déc. 2026, 20:40 ».
  function showBubbleModel(bubble, id, at) {
    if (!bubble || (!id && !at) || bubble.querySelector('.sky-model')) return;
    const name = String(id || '').split('/').pop().replace(/[-:]\d{6,8}$/, '').split('-')
      .map((word) => (word === 'gpt' ? 'GPT' : word.charAt(0).toUpperCase() + word.slice(1))).join(' ');
    const when = at ? new Date(at).toLocaleString(currentLanguage === 'en' ? 'en-GB' : 'fr-FR', { dateStyle: 'medium', timeStyle: 'short' }) : '';
    const label = document.createElement('span');
    label.className = 'sky-model';
    label.textContent = [name, when].filter(Boolean).join(' · ');
    label.title = String(id || '');
    getOrCreateBubbleActionsRow(bubble).querySelector('.ai-assistant-bubble-actions-left').appendChild(label);
  }

  function markBubbleRegenerable(bubble) {
    if (!bubble || bubble.dataset.regenerableApplied === '1') return bubble;
    bubble.dataset.regenerableApplied = '1';
    const regenerateBtn = document.createElement('button');
    regenerateBtn.type = 'button';
    regenerateBtn.className = 'ai-assistant-regenerate-btn';
    regenerateBtn.innerHTML = `<img src="${regenerateIconUrl}" alt="" aria-hidden="true"><span>${i18n.regenerate}</span>`;
    regenerateBtn.title = i18n.regenerateTitle;
    regenerateBtn.setAttribute('aria-label', i18n.regenerateTitle);
    regenerateBtn.addEventListener('click', () => regenerateLastAssistantReply(bubble));
    getOrCreateBubbleActionsRow(bubble).querySelector('.ai-assistant-bubble-actions-left').appendChild(regenerateBtn);
    return bubble;
  }

  function enhanceBotBubble(bubble) {
    if (!bubble || bubble.dataset.bubbleEnhanced === '1') return;
    bubble.dataset.bubbleEnhanced = '1';
    let content = bubble.querySelector(':scope > .ai-assistant-message-content');
    if (!content) {
      content = document.createElement('div');
      content.className = 'ai-assistant-message-content';
      while (bubble.firstChild) content.appendChild(bubble.firstChild);
      bubble.appendChild(content);
    }
    // Conteneur Markdown stable pour la couche de rendu CSS dediee (AI Markdown rendering layer).
    content.classList.add('ai-markdown');
    enhanceCodeBlocks(content);
    enhanceTables(content);
    const rawText = String(bubble._assistantRawText || content.innerText || '').trim();
    const getLiveExportText = () => String(bubble._assistantRawText || rawText || content.innerText || '').trim();
    // Plan de l'agent : le document exporté a un titre, un contexte et ses sources numérotées.
    const getAgentPlan = () => (['done', 'truncated'].includes(bubble._agentRun?.status)
      ? window.DBSMissions?.exportPlan({
        run: bubble._agentRun,
        // Le texte de la bulle porte déjà une liste de sources : on part de la réponse d'origine.
        answer: bubble._agentAnswer,
        ...bubble._sourcesPayload,
        projectName: getProjectById(getActiveSession()?.projectId)?.name
      })
      // Chaque format écrit déjà le titre : celui du plan est retiré pour ne pas le doubler.
      ?.replace(/^# [^\n]*\n+/, '')
      : '');
    const getExportText = () => getAgentPlan() || getLiveExportText();
    const getExportSources = () => (getAgentPlan() ? null : bubble._sourcesPayload);
    if (rawText.length > 80) {
      const exportActions = document.createElement('div');
      exportActions.className = 'ai-assistant-export-actions';
      exportActions.setAttribute('aria-label', i18n.exportDocument);
      const getBaseName = () => slugifyDocumentTitle(getAgentPlan() ? bubble._agentRun.objective : rawText);
      // Titre du document : l'objectif de l'agent, sinon le nom de la conversation.
      const getExportHeading = () => (getAgentPlan()
        ? bubble._agentRun.objective
        : [getActiveSession()?.title].find((title) => title && title !== i18n.sessionDefault))
        || (currentLanguage === 'en' ? 'Assistant answer' : "Réponse de l'assistant");
      const exports = [
        {
          label: 'MD',
          icon: mdExportIconUrl,
          title: i18n.downloadMd,
          // Phase 3 : Markdown re-serialise depuis l'AST (texte normalise),
          // repli automatique sur le texte brut dans buildMarkdownExportText.
          action: () => downloadBlob(new Blob([`# ${getExportHeading().replace(/\s+/g, ' ')}\n\n${buildMarkdownExportText(getExportText())}`], { type: 'text/markdown;charset=utf-8' }), `${getBaseName()}.md`)
        },
        {
          label: 'HTML',
          icon: htmlExportIconUrl,
          title: i18n.downloadHtml,
          // Phase 3 : corps construit depuis l'AST partage (+ citations
          // reappliquees), repli automatique sur le DOM live dans
          // buildExportHtmlBody.
          action: async () => {
            const plan = getAgentPlan();
            const { html, alreadyClean } = buildExportHtmlBody(plan ? { _assistantRawText: plan } : bubble, content);
            downloadBlob(new Blob([buildExportHtml(html, getBaseName(), { alreadyClean, signature: await loadSignatureAssets(), heading: getExportHeading() })], { type: 'text/html;charset=utf-8' }), `${getBaseName()}.html`);
          }
        },
        {
          label: 'PDF',
          icon: pdfExportIconUrl,
          title: i18n.downloadPdf,
          // Phase 4 : PDF construit depuis l'AST partage, citations numerotees
          // comme le chat via bubble._sourcesPayload ; repli automatique sur
          // l'ancien export PDF dans downloadPdfDocument.
          action: () => downloadPdfDocument(getExportText(), getBaseName(), getExportSources(), getExportHeading())
        },
        {
          label: 'DOCX',
          icon: docxExportIconUrl,
          title: i18n.downloadDocx,
          // Phase 4 : DOCX construit depuis l'AST partage (memes citations) ;
          // repli automatique sur l'ancien export DOCX dans buildDocxDocumentXml.
          action: async () => downloadBlob(buildDocxBlob(getExportText(), getExportSources(), await renderSignatureImage(), getExportHeading()), `${getBaseName()}.docx`)
        }
      ];
      exports.forEach((item) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'ai-assistant-export-btn';
        button.dataset.format = item.label;
        button.innerHTML = `<img src="${item.icon}" alt="" aria-hidden="true"><span>${item.label}</span>`;
        button.title = item.title;
        button.setAttribute('aria-label', item.title);
        button.addEventListener('click', async () => {
          lastDownload = null;
          let failed = false;
          try {
            await item.action();
          } catch (error) {
            failed = true;
            throw error;
          } finally {
            reportChatExport(item.label, failed);
          }
        });
        exportActions.appendChild(button);
      });
      getOrCreateBubbleActionsRow(bubble).querySelector('.ai-assistant-bubble-actions-right').appendChild(exportActions);
    }
    // Le bouton "copier toute la bulle" a ete retire volontairement : la copie ne
    // s'applique plus qu'aux elements reellement utiles (blocs de code via
    // enhanceCodeBlocks, tableaux via enhanceTables).
    // Le bouton « Régénérer » n'est PAS pose ici : enhanceBotBubble s'applique
    // aussi aux notices systeme, hors historique — cf. markBubbleRegenerable.
  }

  function setMicState(listening) {
    if (!micButton) return;
    micButton.classList.toggle('is-active', listening);
    micButton.title = listening ? i18n.micOff : i18n.micOn;
    micButton.setAttribute('aria-label', listening ? i18n.micOff : i18n.micOn);
  }

  function setTtsState(enabled) {
    if (!ttsButton) return;
    ttsButton.classList.toggle('is-active', enabled);
    ttsButton.title = enabled ? i18n.ttsOn : i18n.ttsOff;
    ttsButton.setAttribute('aria-label', enabled ? i18n.ttsOn : i18n.ttsOff);
  }

  // Applique au chat les reglages de profile.html#ai-settings qui ne
  // touchent ni au prompt IA (contrairement a Preferences IA / Compagnon IA,
  // deja transmis dans le payload) ni au choix de voix (deja gere par
  // getStoredVoicePreference). Appelee au chargement et a chaque
  // 'dbs-auth-changed' (connexion, ou hydratation tardive des prefs
  // serveur), pour rester a jour sans recharger la page.
  function applyAssistantUiPreferences() {
    let prefs = null;
    try { prefs = window.DBSAuth?.getAssistantPreferences?.(); } catch (_) { prefs = null; }
    if (!prefs) return;

    isVoiceOutputEnabled = prefs.readResponsesAloud === true;
    setTtsState(isVoiceOutputEnabled);
    if (!isVoiceOutputEnabled && window.speechSynthesis) {
      speechTrackingToken += 1;
      window.speechSynthesis.cancel();
      clearSpeechTrackingVisual();
    }

    if (micButton && !micButton.dataset.speechUnsupported) {
      micButton.hidden = prefs.showMicrophone === false;
    }

    voiceLanguagePreference = ['fr', 'en'].includes(prefs.voiceLanguage) ? prefs.voiceLanguage : 'auto';
    showSourcesPreferenceEnabled = prefs.showSourcesWhenAvailable !== false;

    if (panel) panel.classList.toggle('is-density-compact', prefs.chatDensity === 'compact');
  }

  function sanitizeTextForSpeech(rawText) {
    return String(rawText || '')
      .replace(/\r/g, ' ')
      .replace(/(\p{Extended_Pictographic}(?:\uFE0F|\uFE0E)?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\uFE0E)?)*)/gu, ' ')
      .replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*(.+?)\*/g, '$1')
      .replace(/__(.+?)__/g, '$1').replace(/_(.+?)_/g, '$1')
      .replace(/`(.+?)`/g, '$1').replace(/\[(.*?)\]\((.*?)\)/g, '$1')
      .replace(/!\[(.*?)\]\((.*?)\)/g, '$1').replace(/#{1,6}\s*/g, '')
      .replace(/^>\s?/gm, '').replace(/[*_~`|]/g, ' ')
      .replace(/[→←↑↓↔↕↗↘↙↖➜➤➝➞➟➠➡]/g, ' ')
      .replace(/[\u2190-\u21ff\u2300-\u23ff\u2460-\u24ff\u25a0-\u27bf\u2900-\u297f]/g, ' ')
      .replace(/[●•◦▪▫]/g, '').replace(/\s+/g, ' ').trim();
  }

  function stripModelScratchPreamble(rawText) {
    let text = String(rawText || '')
      .replace(/<h([1-6])[^>]*>\s*([^<\n]+?)\s*<\/h\1>/gi, (_, level, content) => `${'#'.repeat(Number(level))} ${content.trim()}`)
      .replace(/<h([1-6])[^>]*>[^#\n\r]*(?=#{1,6}\s)/gi, '')
      .replace(/<\/?h[1-6][^>]*>/gi, '');
    const lines = text.replace(/\r/g, '').split('\n');
    const firstHeadingIndex = lines.findIndex((line) => /^\s{0,3}#{1,6}\s+\S/.test(line));
    if (firstHeadingIndex <= 0) return text;
    const preamble = lines.slice(0, firstHeadingIndex).join('\n').trim();
    const scratchPattern = /\b(we need|we must|now produce|we'll produce|ensure punctuation|must state|none provided|not allowed|produce\.?)\b/i;
    const hasRawTag = /<\/?[a-z][\s\S]*?>/i.test(preamble);
    const mostlyShortScratchLines = lines.slice(0, firstHeadingIndex)
      .filter((line) => line.trim())
      .every((line) => line.trim().length < 140 && !/[.!?]\s+[A-ZÀ-ÖØ-Þ]/.test(line.trim()));
    if (!scratchPattern.test(preamble) && !hasRawTag && !mostlyShortScratchLines) return text;
    text = lines.slice(firstHeadingIndex).join('\n');
    assistantLog('debug', 'assistant_scratch_preamble_removed', { removedChars: preamble.length });
    return text;
  }

  // Les nettoyages de texte ne doivent jamais toucher aux blocs de code (indentation, tableau[1], commentaires #).
  function outsideCode(text, transform) {
    return window.DBSCode ? window.DBSCode.outside(text, transform) : transform(String(text || ''));
  }

  function cleanAssistantReplyText(rawText) {
    return outsideCode(rawText, (text) => stripModelScratchPreamble(text)
      .replace(/<\/?(assistant|user|system)\s*>/gi, '')
      .split('\n')
      .map((line) => normalizeLetterSpacedLineForExport(line))
      .join('\n')
      .replace(/[●•◦▪▫]/g, '').replace(/[ \t]{2,}/g, ' ')
      .replace(/\n{3,}/g, '\n\n').trim());
  }

  function stripModelSourcesSection(replyText) {
    return outsideCode(replyText, stripSourcesLines);
  }

  function stripSourcesLines(rawText) {
    const lines = String(rawText || '').replace(/\r/g, '').split('\n');
    const sourceHeadingPattern = /^\s{0,3}(?:#{1,6}\s*)?(?:\*\*)?\s*(sources?|références?|references?)\s*:?\s*(?:\*\*)?\s*$/i;
    const sourceIntroPattern = /^\s{0,3}(?:sources?|références?|references?)\s+(?:trouvées?|found)\s*:?\s*$/i;
    let sourceStartIndex = -1;

    for (let index = lines.length - 1; index >= 0; index -= 1) {
      const line = lines[index].trim();
      if (sourceHeadingPattern.test(line) || sourceIntroPattern.test(line)) {
        sourceStartIndex = index;
        break;
      }
    }

    if (sourceStartIndex < 0) return String(rawText || '').trim();
    return lines.slice(0, sourceStartIndex).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  // ATTENTION aux classes de blancs ici : `\s` englobe les sauts de ligne. Un
  // `\s{2,}` -> ' ' ecrasait donc chaque ligne vide du Markdown en simple
  // espace, ce qui collait titres, paragraphes et items de liste les uns aux
  // autres ("... et simple 2. Etape 2 — ..."). Ces nettoyages ne doivent
  // toucher qu'aux espaces/tabulations D'UNE MEME LIGNE, jamais a la structure
  // en blocs du Markdown.
  function stripUnsupportedCitationMarkers(rawText, maxSourceIndex = 0) {
    const maxIndex = Math.max(0, Number(maxSourceIndex) || 0);
    return outsideCode(rawText, (text) => text
      .replace(/[ \t]*\[(\d{1,3})\]/g, (match, rawIndex) => {
        const index = Number(rawIndex);
        return index >= 1 && index <= maxIndex ? match : '';
      })
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\n[ \t]+/g, '\n')
      .trim());
  }

  // Meme regle que stripUnsupportedCitationMarkers ci-dessus : on ne collapse
  // que les espaces/tabulations d'une ligne, jamais les sauts de ligne.
  function stripUnsupportedRagCitationMarkers(rawText, validIds = []) {
    const validSet = new Set((validIds || []).map((id) => Number(id)).filter(Number.isFinite));
    return outsideCode(rawText, (text) => text
      .replace(/[ \t]*\[S(\d{1,3})\]/gi, (match, rawIndex) => {
        const index = Number(rawIndex);
        return validSet.has(index) ? match : '';
      })
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\n[ \t]+/g, '\n')
      .trim());
  }

  function extractCitedSourceIds(text) {
    const ids = new Set();
    String(text || '').replace(/\[S(\d{1,3})\]/gi, (match, rawIndex) => {
      const index = Number(rawIndex);
      if (Number.isFinite(index)) ids.add(index);
      return match;
    });
    return ids;
  }

  function isRagCitationsDisplayEnabled(activeProject) {
    if (activeProject && typeof activeProject.ragCitations === 'boolean') return activeProject.ragCitations;
    return assistantSettingsState.documents?.ragCitations !== false;
  }

  function buildRagSourcesMarkdown(usedSources) {
    if (!Array.isArray(usedSources) || !usedSources.length) return '';
    const heading = currentLanguage === 'en' ? '### Sources used' : '### Sources utilisées';
    const lines = usedSources.map((source) => {
      // Type et locators sont facultatifs : les citations du Knowledge
      // Orchestrator (Worker) n'en fournissent pas toujours. On ne concatene
      // que les segments reellement presents pour eviter les tirets orphelins
      // (et un crash si `locators` est absent).
      const locatorLabel = (source.locators || []).join(', ');
      return [`- [S${source.id}] ${source.documentName}`, source.documentType === 'rag' ? '' : source.documentType, locatorLabel]
        .filter(Boolean)
        .join(' — ');
    });
    return [heading, ...lines].join('\n');
  }

  // Rendu carte inline desactive : les sources RAG vivent desormais dans le
  // panneau lateral droit (cf. attachSourcesPanelTrigger + openSourcesPanel).
  // Cette fonction ne fait plus que completer le texte exportable
  // (_assistantRawText) avec la liste des sources, pour que les exports
  // MD/HTML/PDF/DOCX conservent cette information.
  function appendRagSources(bubble, usedSources) {
    // "Sources disponibles" (Parametres IA) : masque le bloc "Sources
    // utilisees" quand l'utilisateur ne veut pas les voir, independamment du
    // reglage ragCitations propre au projet (qui, lui, controle si la citation
    // existe cote prompt/RAG — cf. isRagCitationsDisplayEnabled).
    if (!showSourcesPreferenceEnabled) return;
    const sources = Array.isArray(usedSources) ? usedSources : [];
    if (!bubble || !sources.length) return;
    const sourceMarkdown = buildRagSourcesMarkdown(sources);
    if (!sourceMarkdown) return;
    const existingRawText = String(bubble._assistantRawText || '').trim();
    if (existingRawText && !/(^|\n)#{1,6}\s*(Sources utilisées|Sources used)/i.test(existingRawText)) {
      bubble._assistantRawText = `${existingRawText}\n\n${sourceMarkdown}`;
    }
  }

  function buildSourceFaviconElement(domain) {
    const wrap = document.createElement('span');
    wrap.className = 'ai-source-favicon';
    if (!domain) {
      wrap.classList.add('ai-source-favicon-variant-fallback');
      wrap.textContent = '?';
      return wrap;
    }
    const fallback = document.createElement('span');
    fallback.className = 'ai-source-favicon-fallback';
    fallback.hidden = true;
    fallback.textContent = domain.charAt(0).toUpperCase();

    const img = document.createElement('img');
    img.className = 'ai-source-favicon-img';
    img.src = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`;
    img.alt = '';
    img.loading = 'lazy';
    img.referrerPolicy = 'no-referrer';
    img.addEventListener('error', () => {
      img.hidden = true;
      fallback.hidden = false;
      wrap.classList.add('ai-source-favicon-variant-fallback');
    }, { once: true });

    wrap.appendChild(img);
    wrap.appendChild(fallback);
    return wrap;
  }

  // Panneau Sources : chaque carte a son type et un aperçu en tête.
  const SOURCE_ICONS = {
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    memory: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    attachment: '<path d="m21 11-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7"/>'
  };

  // Le titre suffit aussi aux conversations enregistrées avant ces cartes.
  function getRagSourceType(source) {
    const name = String(source?.documentName || '');
    if (source?.documentType === 'project_memory' || name === 'Mémoire projet') return 'memory';
    if (/^(Mails Gmail|Mail : )/.test(name)) return 'mail';
    if (name.startsWith('Agenda Google')) return 'calendar';
    if (name === 'Fichiers joints') return 'attachment';
    return 'document';
  }

  function buildSourceIcon(type) {
    const icon = document.createElement('span');
    icon.className = 'sky-src-icon';
    icon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SOURCE_ICONS[type]}</svg>`;
    return icon;
  }

  function buildSourcePicture(data) {
    if (!/^data:image\/(jpeg|png|gif|webp|svg\+xml)[;,]/.test(data || '')) return null;
    const image = document.createElement('img');
    image.className = 'sky-src-picture';
    image.src = data;
    image.alt = '';
    return image;
  }

  function buildSourceRow({ type, title, detail, date, link }) {
    const row = document.createElement(link ? 'a' : 'span');
    row.className = 'sky-src-row';
    if (link) {
      row.href = link;
      row.target = '_blank';
      row.rel = 'noopener noreferrer';
    }
    const text = document.createElement('span');
    text.className = 'sky-src-row-text';
    [['strong', title], ['span', detail]].forEach(([tag, value]) => {
      if (!value) return;
      const line = document.createElement(tag);
      line.textContent = value;
      text.appendChild(line);
    });
    row.append(buildSourceIcon(type), text);
    if (date) {
      const when = document.createElement('time');
      when.textContent = date;
      row.appendChild(when);
    }
    return row;
  }

  // Mails et agenda : les premiers éléments lus, à défaut de leur extrait.
  function buildSourceListPreview(type, source, mails) {
    const preview = document.createElement('div');
    preview.className = 'sky-src-preview sky-src-preview-list';
    const single = String(source.documentName).startsWith('Mail : ') ? source.documentName.slice(7) : '';
    const read = type === 'mail' ? (mails || []).filter((mail) => !single || mail.subject === single) : [];
    const rows = read.length
      ? read.slice(0, 4).map((mail) => ({
        type,
        title: mail.name,
        detail: mail.subject,
        date: new Date(mail.at).toLocaleDateString(currentLanguage === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'short' }),
        link: `https://mail.google.com/mail/?authuser=${encodeURIComponent(mail.account)}#all/${encodeURIComponent(mail.threadId)}`
      }))
      : String(source.excerpt || '').split(' · ').filter(Boolean).slice(0, 4).map((title) => ({ type, title }));
    rows.forEach((row) => preview.appendChild(buildSourceRow(row)));
    if (!rows.length) preview.appendChild(buildSourceIcon(type));
    (source.images || []).map(buildSourcePicture).filter(Boolean).forEach((picture) => preview.appendChild(picture));
    if (read.length > rows.length) {
      const more = document.createElement('span');
      more.className = 'sky-src-more';
      more.textContent = currentLanguage === 'en' ? `+ ${read.length - rows.length} more` : `+ ${read.length - rows.length} autres`;
      preview.appendChild(more);
    }
    return preview;
  }

  // Carte web entierement cliquable (toute la carte est un <a>), ouvre
  // l'URL source dans un nouvel onglet. Les cartes RAG (projet/bibliotheque)
  // restent des <article> non cliquables : elles n'ont pas d'URL reelle.
  function buildWebSourcePanelCard(source, index) {
    const domain = getWebSourceDomain(source.link);
    const card = document.createElement('a');
    card.className = 'ai-source-card ai-source-card--web';
    card.href = source.link;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
    card.setAttribute('aria-label', currentLanguage === 'en' ? `Open source: ${source.title}` : `Ouvrir la source : ${source.title}`);

    // Conteneur gauche pour le contenu textuel
    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'ai-source-card-content';

    const head = document.createElement('div');
    head.className = 'ai-source-card-head';
    head.appendChild(buildSourceFaviconElement(domain));
    const domainEl = document.createElement('span');
    domainEl.className = 'ai-source-domain';
    domainEl.textContent = domain || source.link;
    head.appendChild(domainEl);
    contentWrapper.appendChild(head);

    const titleEl = document.createElement('strong');
    titleEl.className = 'ai-source-title';
    titleEl.textContent = source.title;
    contentWrapper.appendChild(titleEl);

    if (source.snippet) {
      const snippet = document.createElement('p');
      snippet.className = 'ai-source-snippet';
      snippet.textContent = source.snippet;
      contentWrapper.appendChild(snippet);
    }

    if (source.publishedDate) {
      const meta = document.createElement('span');
      meta.className = 'ai-source-meta';
      meta.textContent = source.publishedDate;
      contentWrapper.appendChild(meta);
    }

    const badge = document.createElement('span');
    badge.className = 'ai-source-badge ai-source-badge-web';
    badge.textContent = currentLanguage === 'en' ? 'WEB' : 'WEB';
    contentWrapper.appendChild(badge);

    const preview = document.createElement('div');
    preview.className = 'sky-src-preview sky-src-preview-web';
    // Image de la page, ou sa capture : absente d'une conversation rechargée, d'où le logo.
    const picture = buildSourcePicture(source.image);
    if (picture) preview.classList.add('sky-src-preview-photo');
    preview.appendChild(picture || buildSourceFaviconElement(domain));
    card.append(preview, contentWrapper);

    return card;
  }

  // Ouvre un document RAG dans un nouvel onglet — fichier original si
  // disponible (PDF/XLSX/DOCX...), sinon texte extrait, sinon apercu in-app
  // en dernier recours. Partagee entre la carte du panneau Sources
  // (buildRagSourcePanelCard, ou ce comportement existait deja) et les
  // pastilles de citation inline dans le texte des reponses
  // (replaceCitationsWithSourceNames, qui n'ouvrait jusqu'ici QUE le
  // panneau lateral au lieu du document lui-meme) : meme action partout ou
  // une source RAG est referencee, pas seulement dans le panneau.
  function openBlobInNewTab(blob) {
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener');
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  // Les fichiers texte (.md/.txt/.html/.json/.csv) sont stockés tels quels
  // (octets d'origine, déjà en UTF-8), mais leur Content-Type d'origine n'a
  // souvent aucun charset déclaré (ex. file.type === '' pour un .md) :
  // Chrome retombe alors sur un décodage Latin-1 pour un blob: URL sans
  // charset, d'où les accents illisibles (Ã©, Ã¨...). On ne touche jamais
  // aux octets, seulement à l'étiquette MIME, et jamais pour les formats
  // binaires (PDF/DOCX/XLSX/images) qui doivent rester intacts.
  const RAG_TEXTUAL_DOCUMENT_KINDS = new Set(['text', 'html']);
  function withUtf8DocumentCharset(blob, kind) {
    if (!RAG_TEXTUAL_DOCUMENT_KINDS.has(kind)) return blob;
    const currentType = String(blob.type || '');
    if (/charset=/i.test(currentType)) return blob;
    const base = currentType.split(';')[0].trim() || 'text/plain';
    return new Blob([blob], { type: `${base};charset=utf-8` });
  }
  // Retourne true si un onglet/apercu a effectivement ete ouvert, false si
  // le document est introuvable (ex. documentId absent ou plus en cache
  // local) — l'appelant peut alors retomber sur un autre comportement.
  async function openRagSourceDocument(documentId) {
    const target = getKnowledgeDocumentById(documentId);
    if (!target) {
      // Diagnostic volontairement TOUJOURS visible (assistantLog force les
      // niveaux warn/error meme hors mode debug) : permet de confirmer en
      // conditions reelles si le documentId d'une citation correspond a un
      // identifiant vraiment absent de knowledgeLibrary.documents (cache
      // client, cf. getKnowledgeDocumentById), ou s'il s'agit d'un probleme
      // de format/namespace d'identifiant entre le RAG serveur et le cache
      // local. A retirer une fois la cause confirmee.
      assistantLog('warn', 'rag_source_document_not_found_locally', {
        documentId,
        knownLocalDocumentIds: (knowledgeLibrary.documents || []).map((doc) => doc.id)
      });
      return false;
    }
    // 1) Fichier original (PDF, XLSX, DOCX...) -> nouvel onglet / outil adapté.
    try {
      const original = await getKnowledgeOriginalFile(target);
      if (original?.blob) { openBlobInNewTab(withUtf8DocumentCharset(original.blob, target.kind)); return true; }
    } catch (error) { /* repli */ }
    // 2) Sinon (ex. .md / .txt sans original conservé) -> texte extrait en
    //    blob ouvert dans un nouvel onglet, pour que TOUTE source s'ouvre.
    try {
      const extracted = typeof buildDocumentExtractMarkdown === 'function'
        ? buildDocumentExtractMarkdown(target)
        : (getKnowledgeDocChunks(target) || []).join('\n\n');
      if (extracted) {
        openBlobInNewTab(new Blob([extracted], { type: 'text/markdown;charset=utf-8' }));
        return true;
      }
    } catch (error) { /* dernier repli */ }
    if (typeof openKnowledgeDocumentPreview === 'function') { openKnowledgeDocumentPreview(target); return true; }
    return false;
  }

  // Active le projet cible et navigue directement sur son onglet "Mémoire"
  // (memoire persistante editable, cf. navigateToProjectTab/openProject).
  // Retourne false si le projet n'existe plus (ex. supprime depuis) —
  // l'appelant retombe alors sur le comportement par defaut (panneau Sources).
  function openProjectMemoryTab(projectId) {
    if (!projectId || !getProjectById(projectId)) return false;
    projectsState.activeProjectId = projectId;
    saveProjectsState();
    return navigateToProjectTab('memory');
  }

  // Point d'entree PARTAGE pour ouvrir la cible d'une citation RAG — inline
  // (replaceCitationsWithSourceNames) ET carte du panneau Sources
  // (buildRagSourcePanelCard). Cas special : la memoire projet
  // (source.documentType === 'project_memory', cf.
  // cloudflare/knowledge/sources/projectMemorySource.js) n'est PAS un
  // fichier indexe mais le champ persistant editable du projet — son
  // documentId porte alors l'identifiant du PROJET, pas d'un document.
  // Tenter openRagSourceDocument dessus echouerait toujours (aucun
  // knowledgeLibrary.documents ne correspond a un id de projet), d'ou ce
  // branchement en amont vers l'onglet "Mémoire" plutot qu'un panneau
  // Sources qui se recontente d'afficher ce que l'utilisateur voit deja.
  async function openRagCitationTarget(source) {
    if (source?.documentType === 'project_memory') return openProjectMemoryTab(source.documentId);
    return openRagSourceDocument(source?.documentId);
  }

  // Extension -> "kind" (meme taxonomie que knowledgeLibrary : pdf/html/
  // image/docx/excel/powerpoint/text/document). Necessaire pour les sources
  // RAG SANS document local en cache (cf. rag_source_document_not_found_locally
  // plus haut) : source.documentType ne contient que le type de recuperation
  // ("rag"), jamais le type de fichier — seul le nom permet d'inferer un kind.
  function inferDocumentKindFromName(name) {
    const ext = String(name || '').split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'].includes(ext)) return 'image';
    if (ext === 'pdf') return 'pdf';
    if (ext === 'html' || ext === 'htm') return 'html';
    if (ext === 'docx' || ext === 'doc') return 'docx';
    if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') return 'excel';
    if (ext === 'pptx' || ext === 'ppt') return 'powerpoint';
    if (ext === 'txt' || ext === 'md' || ext === 'json') return 'text';
    return 'document';
  }

  // Vignette de la carte source (panneau Sources). Deux chemins :
  // - Document present dans knowledgeLibrary (localDoc non-null) : reutilise
  //   TEL QUEL renderLibraryDocumentThumb (meme fonction que la grille de la
  //   Bibliotheque) — vrai rendu de 1ere page PDF genere/mis en cache a
  //   l'import, ou feuille coloree par type. Meme langage visuel partout
  //   ou un document indexe est represente dans l'app.
  // - Sinon (source RAG jamais mise en cache dans ce navigateur — cas frequent
  //   pour les documents projet, cf. commentaire dans openRagSourceDocument) :
  //   feuille coloree d'apres le seul nom du document cite.
  const getSourceFileName = (source) => String(source?.documentName || '').split(' › ')[0];

  function buildRagSourceThumb(source, localDoc) {
    const thumb = document.createElement('span');
    const isProjectMemory = source?.documentType === 'project_memory';
    const kind = localDoc?.kind || (isProjectMemory ? 'project_memory' : inferDocumentKindFromName(getSourceFileName(source)));
    thumb.className = `ai-source-thumb ai-source-thumb-${kind}`;
    if (localDoc) {
      renderLibraryDocumentThumb(localDoc, thumb);
      return thumb;
    }
    thumb.appendChild(createDocumentSheet(getFileExtension(getSourceFileName(source)) || (isProjectMemory ? 'MEMO' : 'DOC'), kind));
    return thumb;
  }

  function buildRagSourcePanelCard(source, number, mails) {
    const en = currentLanguage === 'en';
    const isGlobal = source.sourceScope === 'global';
    const type = getRagSourceType(source);
    // L'agent ne donne que le nom : le document de la bibliothèque est retrouvé par lui.
    const doc = getKnowledgeDocumentById(source.documentId)
      || (type === 'document' ? (knowledgeLibrary.documents || []).find((item) => item.name === getSourceFileName(source)) : null);
    const target = doc && !source.documentId ? { ...source, documentId: doc.id } : source;
    const card = document.createElement('article');
    // Sans document rattaché (agent, mémoire), la carte montre l'extrait et ne s'ouvre pas.
    const openable = Boolean(target.documentId);
    card.className = `ai-source-card sky-src-${type} ${openable ? 'ai-source-card-openable' : ''} ${isGlobal ? 'ai-source-card--global' : 'ai-source-card--project'}`;
    if (openable) {
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', `${en ? 'Open document: ' : 'Ouvrir le document : '}${source.documentName}`);
    }

    // Conteneur gauche pour le contenu textuel
    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'ai-source-card-content';

    const head = document.createElement('div');
    head.className = 'ai-source-card-head';

    if (number) {
      const badge = document.createElement('span');
      badge.className = 'ai-source-number-badge';
      badge.textContent = number;
      head.appendChild(badge);
    }

    const isProjectMemory = source?.documentType === 'project_memory';
    const titleEl = document.createElement('div');
    titleEl.className = `ai-source-title ${isProjectMemory ? 'ai-source-title-centered' : ''}`;
    titleEl.textContent = source.documentName;
    head.appendChild(titleEl);
    contentWrapper.appendChild(head);

    const meta = document.createElement('span');
    meta.className = 'ai-source-meta';
    meta.textContent = (source.locators || []).join(', ');
    contentWrapper.appendChild(meta);

    if (source.excerpt && type !== 'mail' && type !== 'calendar') {
      const snippet = document.createElement('p');
      snippet.className = 'ai-source-snippet';
      snippet.textContent = source.excerpt;
      contentWrapper.appendChild(snippet);
    }

    // Date et heure d'ajout (tracabilite) depuis l'import du document.
    const added = Number(doc?.importedAt) || 0;
    if (added) {
      const addedEl = document.createElement('span');
      addedEl.className = 'ai-source-added';
      const when = new Date(added);
      const datePart = when.toLocaleDateString(en ? 'en-US' : 'fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const timePart = when.toLocaleTimeString(en ? 'en-US' : 'fr-FR', { hour: '2-digit', minute: '2-digit' });
      addedEl.textContent = en ? `Added ${datePart} at ${timePart}` : `Ajouté le ${datePart} à ${timePart}`;
      contentWrapper.appendChild(addedEl);
    }

    const badge = document.createElement('span');
    badge.className = `ai-source-badge ${isGlobal ? 'ai-source-badge-global' : 'ai-source-badge-project'}`;
    badge.textContent = {
      mail: 'Gmail',
      calendar: 'Google Agenda',
      memory: en ? 'Memory' : 'Mémoire',
      attachment: en ? 'Attached file' : 'Fichier joint',
      document: isGlobal ? (en ? 'Global library' : 'Bibliothèque globale') : 'Document'
    }[type];
    contentWrapper.appendChild(badge);

    if (source.excerpt) card.dataset.excerpt = source.excerpt;

    let preview;
    if (type === 'mail' || type === 'calendar') {
      preview = buildSourceListPreview(type, source, mails);
    } else {
      preview = document.createElement('div');
      preview.className = `sky-src-preview sky-src-preview-${type}`;
      preview.appendChild(type === 'document' ? buildRagSourceThumb(source, doc) : buildSourceIcon(type));
    }
    card.append(preview, contentWrapper);

    // Clic / Entrée -> ouvre le document local dans un nouvel onglet (fichier
    // original si disponible, sinon apercu). Cf. openRagSourceDocument,
    // partagee avec les pastilles de citation inline.
    //
    // openRagCitationTarget renvoie false quand le document n'a jamais ete
    // mis en cache dans CE navigateur (cf. getKnowledgeDocumentById) — cas
    // frequent pour des sources RAG projet indexees depuis un autre appareil
    // ou importees hors upload manuel. Avant ce correctif, ce cas echouait
    // silencieusement : la carte semblait "morte" au clic (aucune ouverture,
    // aucun retour visuel), ce qui a ete signale comme "les liens des cartes
    // ne sont plus cables". Ce n'est pas une regression du clic lui-meme
    // (toujours cable, cf. addEventListener ci-dessous) mais l'absence de
    // feedback quand l'ouverture reelle echoue : on l'ajoute ici plutot que
    // de laisser l'utilisateur croire a un bug de cablage.
    let feedbackTimer = null;
    const showUnavailableFeedback = () => {
      clearTimeout(feedbackTimer);
      const previousText = meta.textContent;
      card.classList.add('ai-source-card-unavailable');
      meta.textContent = i18n.sourceDocumentUnavailable;
      feedbackTimer = window.setTimeout(() => {
        card.classList.remove('ai-source-card-unavailable');
        meta.textContent = previousText;
      }, 2200);
    };
    const openDocument = async () => {
      const opened = await openRagCitationTarget(target);
      if (!opened) showUnavailableFeedback();
    };
    if (!openable) return card;
    card.addEventListener('click', openDocument);
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openDocument(); }
    });

    return card;
  }

  function renderSourcesPanelBody(payload) {
    if (!sourcesPanelBody) return;
    sourcesPanelBody.innerHTML = '';
    const rawRagSources = Array.isArray(payload?.ragSources) ? payload.ragSources : [];
    const webSources = Array.isArray(payload?.webSources) ? payload.webSources : [];
    // Numerote a partir de la liste COMPLETE (avant dedup) : un marqueur
    // inline [S5] doit rester resolvable meme si la source #5 a ete
    // fusionnee avec la #4 dans la liste de cartes ci-dessous.
    const ragNumberById = buildRagSourceNumberMap(rawRagSources);
    // Liste de CARTES dedupliquee par document (cf. dedupeRagSources) : le
    // texte de la reponse peut citer un meme document plusieurs fois
    // (plusieurs passages distincts), mais le panneau n'affiche qu'une carte
    // par fichier reel.
    const ragSources = dedupeRagSources(rawRagSources);
    const projectSources = ragSources.filter((source) => source.sourceScope !== 'global');
    const globalSources = ragSources.filter((source) => source.sourceScope === 'global');

    // On ne construit que les groupes non vides. Le libelle de section
    // ("Sources web", "Sources projet"…) n'est affiche que lorsqu'il y a
    // plusieurs groupes a distinguer : avec un seul groupe il fait doublon
    // avec le compteur "Sources · N" de l'en-tete (cf. ChatGPT).
    const groups = [
      { title: currentLanguage === 'en' ? 'Web sources' : 'Sources web', cards: webSources.map((source, index) => buildWebSourcePanelCard(source, index)) },
      { title: 'Sources', cards: projectSources.map((source) => buildRagSourcePanelCard(source, ragNumberById.get(Number(source.id)), payload?.mails)) },
      { title: currentLanguage === 'en' ? 'Global library' : 'Bibliothèque globale', cards: globalSources.map((source) => buildRagSourcePanelCard(source, ragNumberById.get(Number(source.id)), payload?.mails)) }
    ].filter((group) => group.cards.length);
    const showSectionTitles = groups.length > 1;

    groups.forEach(({ title, cards }) => {
      const section = document.createElement('section');
      section.className = 'ai-sources-section';
      if (showSectionTitles) {
        const heading = document.createElement('h4');
        heading.className = 'ai-sources-section-title';
        heading.textContent = title;
        section.appendChild(heading);
      }
      cards.forEach((card) => section.appendChild(card));
      sourcesPanelBody.appendChild(section);
    });

    // Compteur global dans l'en-tete, facon ChatGPT ("Sources · N").
    const totalSources = webSources.length + projectSources.length + globalSources.length;
    const countEl = document.getElementById('ai-assistant-sources-panel-count');
    if (countEl) {
      if (totalSources > 0) {
        countEl.textContent = `· ${totalSources}`;
        countEl.hidden = false;
      } else {
        countEl.textContent = '';
        countEl.hidden = true;
      }
    }

    if (!webSources.length && !projectSources.length && !globalSources.length) {
      const empty = document.createElement('p');
      empty.className = 'ai-assistant-project-empty';
      empty.textContent = currentLanguage === 'en' ? 'No sources for this reply.' : 'Aucune source pour cette réponse.';
      sourcesPanelBody.appendChild(empty);
    }
  }

  function openSourcesPanel(payload) {
    if (!sourcesPanel) return;
    if (panelsMustBeExclusive() && panel?.classList.contains('has-history-open')) {
      setHistoryPanelOpen(false, false);
    }
    renderSourcesPanelBody(payload);
    sourcesPanel.classList.add('ai-sources-panel-open', 'ai-assistant-sources-panel-open');
    sourcesPanel.setAttribute('aria-hidden', 'false');
    panel?.classList.add('has-sources-open');
    document.body.classList.add('has-sources-open');
  }

  function closeSourcesPanel() {
    if (!sourcesPanel) return;
    sourcesPanel.classList.remove('ai-sources-panel-open', 'ai-assistant-sources-panel-open');
    sourcesPanel.setAttribute('aria-hidden', 'true');
    panel?.classList.remove('has-sources-open');
    document.body.classList.remove('has-sources-open');
  }

  function openSourcesPanelForMessage(messageId) {
    const payload = sourcesPanelPayloadByMessageId.get(String(messageId));
    if (!payload) return;
    openSourcesPanel(payload);
  }

  // Petit declencheur "Sources (N)" ajoute sous un message assistant : ouvre
  // le panneau droit avec les sources de CE message uniquement, separees
  // web / projet / bibliotheque globale. N'est jamais ajoute si la reponse
  // n'a utilise aucune source (mémoire projet seule => pas de bouton).
  // Le bouton "Sources (N)" est un frere de .ai-assistant-message-content,
  // pas un enfant : il doit s'aligner avec les boutons d'export (MD/HTML/
  // PDF/DOCX) sous la reponse, pas se meler au texte rendu.
  function attachSourcesPanelTrigger(bubble, { ragSources = [], webSources = [] } = {}) {
    if (!bubble) return;
    // Même compte que le panneau : un document cité par plusieurs extraits vaut une source.
    const count = new Set((ragSources || []).map(ragSourceDedupeKey)).size + (webSources?.length || 0);
    if (!count || bubble.dataset.sourcesPanelReady === '1') return;
    bubble.dataset.sourcesPanelReady = '1';
    if (!bubble.dataset.messageId) bubble.dataset.messageId = String(++sourcesPanelMessageCounter);
    const messageId = bubble.dataset.messageId;
    const payload = { ragSources, webSources };
    bubble._sourcesPayload = payload;
    sourcesPanelPayloadByMessageId.set(messageId, payload);

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'ai-sources-trigger ai-sources-button';
    trigger.setAttribute('data-sources-button', '');
    trigger.dataset.messageId = messageId;
    trigger.textContent = `${currentLanguage === 'en' ? 'Sources' : 'Sources'} (${count})`;
    trigger.setAttribute('aria-label', currentLanguage === 'en' ? `View ${count} sources for this reply` : `Voir les ${count} sources de cette réponse`);
    trigger.addEventListener('click', () => openSourcesPanelForMessage(messageId));

    // .ai-assistant-export-actions n'est plus un enfant direct de bubble
    // (nichee dans .ai-assistant-bubble-actions-row > ...-right depuis le
    // regroupement Regenerer/exports) : insertBefore exige un enfant direct,
    // on cible donc la rangee elle-meme.
    const actionsRow = bubble.querySelector(':scope > .ai-assistant-bubble-actions-row');
    if (actionsRow) bubble.insertBefore(trigger, actionsRow);
    else bubble.appendChild(trigger);
  }

  function buildWebSourcesMarkdown(results) {
    const sources = normalizeWebSearchResults(results);
    if (!sources.length) return '';
    const heading = currentLanguage === 'en' ? '### Web references' : '### Références web';
    const lines = sources.map((source, index) => {
      const title = escapeMarkdownLinkText(source.title || getReadableSourceName(source));
      return `${index + 1}. [${title}](${source.link})`;
    });
    return [heading, ...lines].join('\n');
  }

  function escapeMarkdownLinkText(text) {
    return String(text || '')
      .replace(/\\/g, '\\\\')
      .replace(/\[/g, '\\[')
      .replace(/\]/g, '\\]')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeWebSearchResults(results) {
    if (!Array.isArray(results)) return [];
    const seen = new Set();
    return results
      .map((result, index) => ({
        index: Number(result?.index) > 0 ? Number(result.index) : index + 1,
        title: String(result?.title || result?.link || '').trim(),
        link: String(result?.link || '').trim(),
        snippet: String(result?.snippet || '').replace(/\s+/g, ' ').trim().slice(0, 220),
        publishedDate: String(result?.publishedDate || '').trim(),
        score: result?.score ?? null
      }))
      .filter((result) => result.title && /^https?:\/\//i.test(result.link))
      .filter((result) => {
        const key = result.link.replace(/\/$/, '').toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
  }

  function getWebSourceDomain(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch (error) {
      return '';
    }
  }

  function getReadableSourceName(source) {
    const domain = getWebSourceDomain(source.link);
    if (!domain) return source.title;
    return domain
      .split('.')
      .slice(0, -1)
      .join('.')
      .replace(/(^|[-.])\w/g, (match) => match.toUpperCase())
      .replace(/[-.]/g, ' ');
  }

  // Grille de cartes inline desactivee : les sources web vivent desormais
  // dans le panneau lateral droit (cf. attachSourcesPanelTrigger +
  // openSourcesPanel). On garde uniquement (1) le branchement des citations
  // [1][2]... presentes dans le texte vers des liens cliquables, et (2) le
  // complement du texte exportable (_assistantRawText) pour les exports
  // MD/HTML/PDF/DOCX.
  function appendWebSearchSources(bubble, results) {
    if (!showSourcesPreferenceEnabled) return;
    const sources = normalizeWebSearchResults(results);
    const content = bubble?.querySelector('.ai-assistant-message-content');
    if (!content || !sources.length) return;

    const sourceByIndex = new Map(sources.map((source, index) => [index + 1, source]));
    content.querySelectorAll('.ai-assistant-citation').forEach((citation) => {
      const sourceIndex = Number((citation.textContent || '').match(/\d+/)?.[0] || 0);
      const source = sourceByIndex.get(sourceIndex);
      if (!source) {
        citation.remove();
        return;
      }
      if (citation.querySelector('a')) return;
      const link = document.createElement('a');
      link.href = source.link;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = `[${sourceIndex}]`;
      link.title = source.title;
      citation.textContent = '';
      citation.appendChild(link);
    });

    const sourceMarkdown = buildWebSourcesMarkdown(sources);
    if (sourceMarkdown) {
      const existingRawText = String(bubble._assistantRawText || '').trim();
      if (existingRawText && !/(^|\n)#{1,6}\s*(Références web|Web references)/i.test(existingRawText)) {
        bubble._assistantRawText = `${existingRawText}\n\n${sourceMarkdown}`;
      }
    }
  }

  function formatAssistantApiError(apiError) {
    const diagnostic = typeof apiError === 'object' && apiError !== null ? apiError.diagnostic : null;
    const statusCode = Number(diagnostic?.status_code || diagnostic?.status || apiError?.httpStatus || 0);
    // RATE_LIMITED : quota horaire par utilisateur applique par le proxy
    // /ai/chat (voir cloudflare/auth.js checkRateLimit), distinct du 429
    // upstream saturation traite plus bas. Message dedie car l'utilisateur
    // doit attendre le prochain top horaire, pas juste "quelques instants".
    if (typeof apiError === 'object' && apiError !== null && apiError.error === 'RATE_LIMITED') {
      return i18n.hourlyRateLimitError;
    }
    const normalized = String(
      typeof apiError === 'object' && apiError !== null
        ? `${apiError.error || ''} ${diagnostic?.upstream_error || ''}`
        : apiError || ''
    ).toLowerCase();
    if (!normalized) return i18n.fallbackConnectionError;
    if (statusCode === 429 || normalized.includes('rate limit') || normalized.includes('provider returned error')) {
      return i18n.rateLimitError;
    }
    return i18n.friendlyApiError;
  }

  // Ajoute, si l'utilisateur est "connecté" localement (scripts/dbs-auth.js),
  // un bloc informatif payload.user = { userId, email, authClientState } au
  // payload envoye au Worker.
  //
  // ATTENTION (securite) : cette information est purement INDICATIVE et forgee
  // cote client — elle ne prouve rien. On n'envoie volontairement PAS
  // "isAuthenticated" comme s'il s'agissait d'une preuve. La verification
  // reelle de l'identite DOIT etre faite cote serveur (Worker/API) : voir
  // docs/CHATBOT_AUTH_SECURITY.md. Tant que ce n'est pas en place, ne jamais
  // s'appuyer sur payload.user pour une decision de securite, seulement pour
  // du contexte/analytics best-effort.
  function withAuthInfo(payload) {
    const user = window.DBSAuth?.getCachedUser?.();
    payload.user = user
      ? { userId: user.id, email: user.email, authClientState: user.provider || 'local-dev' }
      : null;
    // Personnalisation uniquement (jamais de securite) : ne doit jamais faire
    // echouer l'envoi du message si DBSAuth est absent ou en erreur.
    let preferences = null;
    try { preferences = window.DBSAuth?.getAssistantPreferences?.(); } catch (_) { preferences = null; }
    if (preferences) {
      payload.preferences = {
        projectStyle: preferences.projectStyle,
        favoriteFormat: preferences.favoriteFormat,
        detailLevel: preferences.detailLevel,
        preferredLanguage: preferences.preferredLanguage,
        tone: preferences.tone,
        companion: preferences.companion,
        aiVoice: preferences.aiVoice,
        voiceAuto: preferences.voiceAuto,
        readResponsesAloud: preferences.readResponsesAloud,
        voiceLanguage: preferences.voiceLanguage,
        showMicrophone: preferences.showMicrophone,
        chatDensity: preferences.chatDensity,
        showSourcesWhenAvailable: preferences.showSourcesWhenAvailable
      };
    }
    return payload;
  }

  // Consomme le flux SSE emis par le Worker (protocole : data: {"type":
  // "meta"|"delta"|"done"|"error", ...}) et retourne un objet de MEME forme
  // que la reponse JSON classique (reply, web_search_*, model...), enrichi de
  // streamed: true. handlers.onDelta(accumule, delta) est appele au fil de
  // l'eau pour le rendu incremental.
  async function consumeAssistantStream(response, handlers, startedAt) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let meta = {};
    let accumulated = '';
    let doneEvent = null;
    let streamErrorMessage = '';
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let newlineIndex;
        while ((newlineIndex = buffer.indexOf('\n')) !== -1) {
          const line = buffer.slice(0, newlineIndex).replace(/\r$/, '').trim();
          buffer = buffer.slice(newlineIndex + 1);
          if (!line.startsWith('data:')) continue;
          let event = null;
          try { event = JSON.parse(line.slice(5).trim()); } catch (_) { continue; }
          if (event?.type === 'meta') {
            meta = event;
          } else if (event?.type === 'delta' && typeof event.text === 'string') {
            accumulated += event.text;
            try { handlers?.onDelta?.(accumulated, event.text); } catch (_) { /* le rendu ne doit jamais casser la lecture */ }
          } else if (event?.type === 'done') {
            doneEvent = event;
          } else if (event?.type === 'error') {
            streamErrorMessage = String(event.message || 'stream_error');
          }
        }
      }
    } catch (error) {
      // Interruption (bouton stop, coupure reseau) avec du texte deja recu :
      // la reponse partielle reste exploitable — on la finalise au lieu de la
      // jeter (et la bulle deja affichee est reprise par le chemin de succes).
      // Sans texte recu, on laisse remonter : askAI gere l'erreur comme avant.
      if (accumulated) {
        return { ...meta, ok: true, reply: accumulated, streamed: true, streamAborted: true, httpStatus: response.status };
      }
      throw error;
    }
    if (!accumulated) {
      return {
        ok: false,
        error: streamErrorMessage ? 'stream_error' : 'empty_stream_reply',
        diagnostic: streamErrorMessage ? { message: streamErrorMessage } : null,
        httpStatus: response.status
      };
    }
    assistantLog('debug', 'api_response', {
      ok: true,
      httpStatus: response.status,
      model: meta?.resolved_model || meta?.model || '',
      streamed: true,
      finishReason: doneEvent?.finish_reason || null,
      durationMs: Math.round(performance.now() - startedAt)
    });
    return {
      ...meta,
      ok: true,
      reply: accumulated,
      streamed: true,
      finish_reason: doneEvent?.finish_reason || null,
      httpStatus: response.status
    };
  }

  async function sendAssistantRequest(payload, signal, streamHandlers = null) {
    const startedAt = performance.now();
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // credentials inclus quand on passe par le proxy API (cookie de session).
      credentials: API_USES_PROXY ? 'include' : 'same-origin',
      signal,
      body: JSON.stringify(withAuthInfo(payload))
    });
    // Le proxy protege renvoie 401 AUTH_REQUIRED si la session serveur manque :
    // on rouvre la modale de connexion plutot que d'afficher une erreur brute.
    if (response.status === 401) {
      try { window.DBSAuth?.refreshSession?.(); window.DBSAuth?.openAuthModal?.(); } catch (_) { /* no-op */ }
    }
    const responseContentType = String(response.headers.get('Content-Type') || '');
    if (streamHandlers && response.ok && response.body && responseContentType.includes('text/event-stream')) {
      return await consumeAssistantStream(response, streamHandlers, startedAt);
    }
    const raw = await response.text();
    let data = null;
    try {
      data = raw ? JSON.parse(raw) : {};
    } catch (error) {
      const invalidResponseError = new Error('invalid_assistant_response');
      invalidResponseError.status = response.status;
      invalidResponseError.rawLength = raw.length;
      throw invalidResponseError;
    }
    assistantLog(response.ok && data?.ok ? 'debug' : 'warn', 'api_response', {
      ok: Boolean(data?.ok),
      httpStatus: response.status,
      model: data?.resolved_model || data?.model || '',
      fallbackModelUsed: Boolean(data?.fallback_model_used),
      durationMs: Math.round(performance.now() - startedAt)
    });
    return {
      ...data,
      httpStatus: response.status
    };
  }

  // RAG vectoriel serveur (cloudflare/ragPipeline.js) : best-effort, jamais
  // bloquant. Tant que le backend vectoriel n'est pas active cote Worker
  // (Vectorize pas encore deploye), ces appels renvoient ok:false et le RAG
  // navigateur (scoreKnowledgeChunk) reste utilise sans regression.
  const RAG_REMOTE_TIMEOUT_MS = 6000;

  async function callRagRemote(payload) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), RAG_REMOTE_TIMEOUT_MS);
    try {
      const response = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Meme logique que sendAssistantRequest() : le cookie de session n'est
        // requis (et cross-origin) que lorsque API_ENDPOINT pointe vers le
        // proxy /ai/chat authentifie.
        credentials: API_USES_PROXY ? 'include' : 'same-origin',
        signal: controller.signal,
        body: JSON.stringify(payload)
      });
      const data = await response.json().catch(() => ({ ok: false, error: 'invalid_response' }));
      return data;
    } catch (error) {
      return { ok: false, error: error?.name === 'AbortError' ? 'timeout' : 'network_error' };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  // Instrumentation reelle du pipeline documentaire (onglet admin
  // Documents) : best-effort, jamais bloquant pour l'experience utilisateur.
  // Chaque etape reellement franchie (upload, parsing, chunking, indexation,
  // utilisation RAG, suppression) emet un evenement ; aucune etape non
  // franchie n'est journalisee.
  function trackDocumentEvent(eventType, doc, meta = {}) {
    try {
      callRagRemote({
        mode: 'event',
        event_type: eventType,
        sessionId: getActiveSession()?.id || '',
        event_value: doc?.name || doc?.documentId || '',
        meta: {
          documentId: doc?.id || doc?.documentId || '',
          projectId: doc?.projectId || getDocumentProjectId(doc) || '',
          ...meta
        }
      });
    } catch (error) {
      assistantLog('debug', 'document_event_track_failed', { eventType, reason: error?.message || 'unknown' });
    }
  }

  async function indexDocumentRemotely(doc) {
    if (!doc?.id) return;
    const chunks = getKnowledgeDocChunks(doc).map((text, index) => ({
      index,
      text,
      locator: extractKnowledgeChunkLocator(text, doc.kind || doc.type, index)
    }));
    if (!chunks.length) return;
    try {
      const result = await callRagRemote({
        mode: 'rag_index',
        documentId: doc.id,
        projectId: getDocumentProjectId(doc) || '',
        documentName: doc.name,
        chunks,
        mimeType: doc.mimeType || doc.type || '',
        sizeBytes: Number(doc.size) || 0,
        sourceType: doc.kind || doc.type || ''
      });
      if (result?.ok) {
        doc.vectorIndexedAt = Date.now();
        saveKnowledgeLibrary();
        trackDocumentEvent('document_indexed', doc, { chunksIndexed: result.indexed, skipped: result.skipped });
      } else {
        trackDocumentEvent('document_index_failed', doc, { error: result?.error || 'unknown' });
      }
    } catch (error) {
      assistantLog('debug', 'rag_index_remote_failed', { reason: error?.message || 'unknown' });
      trackDocumentEvent('document_index_failed', doc, { error: error?.message || 'unknown' });
    }
  }

  // Par lots de 5 (plafond du worker) : chaque appel compte dans la limite horaire.
  async function deleteDocumentsRemotely(documentIds) {
    for (let start = 0; start < documentIds.length; start += 5) {
      const result = await callRagRemote({ mode: 'rag_delete', documentIds: documentIds.slice(start, start + 5) });
      if (!result?.ok) assistantLog('warn', 'rag_delete_batch_failed', { reason: result?.error || 'partial' });
    }
  }

  async function deleteDocumentRemotely(documentId) {
    if (!documentId) return;
    try {
      await callRagRemote({ mode: 'rag_delete', documentId });
    } catch (error) {
      assistantLog('debug', 'rag_delete_remote_failed', { reason: error?.message || 'unknown' });
    }
  }

  async function queryRagRemotely(queryText, projectId, options = {}) {
    return callRagRemote({
      mode: 'rag_query',
      query: queryText,
      projectId: projectId || '',
      includeGlobalLibrary: Boolean(options.includeGlobalLibrary),
      maxPassages: options.maxPassages,
      similarityThreshold: options.similarityThreshold
    });
  }

  function scheduleVectorMigrationForExistingDocuments() {
    const pending = (knowledgeLibrary.documents || []).filter((doc) => !doc.vectorIndexedAt);
    if (!pending.length) return;
    // Indexation douce en arriere-plan, une fois par document, sans bloquer l'UI.
    pending.reduce((promise, doc) => promise.then(() => indexDocumentRemotely(doc)), Promise.resolve());
  }

  function ensureSpeechSegmentSpans(bubble) {
    if (!bubble) return [];
    const content = bubble.querySelector('.ai-assistant-message-content');
    if (!content) return [];
    const existing = Array.from(content.querySelectorAll('.ai-assistant-tts-segment'));
    if (existing.length) return existing;
    const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node?.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        // Un bloc de code ne se lit pas a voix haute, et le decouper casserait sa mise en forme.
        if (node.parentElement?.closest('.ai-assistant-code-block')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const textNodes = [];
    let current = walker.nextNode();
    while (current) { textNodes.push(current); current = walker.nextNode(); }
    textNodes.forEach((node) => {
      const parts = node.nodeValue.match(/[^.!?…\n]+[.!?…]?[\s\n]*/g) || [node.nodeValue];
      const frag = document.createDocumentFragment();
      parts.forEach((part) => {
        if (!part) return;
        if (!part.trim()) { frag.appendChild(document.createTextNode(part)); return; }
        const segment = document.createElement('span');
        segment.className = 'ai-assistant-tts-segment';
        segment.textContent = part;
        frag.appendChild(segment);
      });
      node.parentNode?.replaceChild(frag, node);
    });
    return Array.from(content.querySelectorAll('.ai-assistant-tts-segment'));
  }

  function clearSpeechTrackingVisual() {
    if (!activeSpeechTracking) return;
    const { bubble, segmentSpans, fallbackTimerId, fallbackStartTimeoutId } = activeSpeechTracking;
    if (fallbackTimerId) clearTimeout(fallbackTimerId);
    if (fallbackStartTimeoutId) clearTimeout(fallbackStartTimeoutId);
    bubble?.classList.remove('is-speaking');
    segmentSpans?.forEach((span) => span.classList.remove('is-speaking'));
    activeSpeechTracking = null;
  }

  function updateSpeechTrackingAtIndex(segmentIndex) {
    if (!activeSpeechTracking || segmentIndex < 0) return;
    const { segmentSpans, bubble, activeSegmentIndex } = activeSpeechTracking;
    if (!segmentSpans.length || segmentIndex === activeSegmentIndex) return;
    if (activeSegmentIndex >= 0 && segmentSpans[activeSegmentIndex]) segmentSpans[activeSegmentIndex].classList.remove('is-speaking');
    const next = segmentSpans[segmentIndex];
    if (!next) return;
    bubble.classList.add('is-speaking');
    next.classList.add('is-speaking');
    activeSpeechTracking.activeSegmentIndex = segmentIndex;
  }

  function buildSpeechSegmentMap(segmentSpans) {
    const segments = [];
    if (!segmentSpans?.length) return segments;
    let cursor = 0;
    segmentSpans.forEach((span, spanIndex) => {
      const normalized = sanitizeTextForSpeech(span.textContent || '');
      if (!normalized) return;
      const start = cursor;
      const end = start + normalized.length;
      segments.push({ spanIndex, start, end });
      cursor = end + 1;
    });
    return segments;
  }

  function buildSpeechTextFromSegments(segmentSpans) {
    if (!segmentSpans?.length) return '';
    return segmentSpans.map((span) => sanitizeTextForSpeech(span.textContent || '')).filter(Boolean).join(' ').trim();
  }

  function getSegmentIndexForChar(segments, charIndex) {
    if (!segments.length) return -1;
    for (let i = segments.length - 1; i >= 0; i -= 1) {
      if (charIndex >= segments[i].start) return segments[i].spanIndex;
    }
    return segments[0].spanIndex;
  }

  function startEstimatedSpeechTracking(utteranceRate = 1) {
    if (!activeSpeechTracking || activeSpeechTracking.fallbackTimerId) return;
    const safeRate = Number.isFinite(utteranceRate) && utteranceRate > 0 ? utteranceRate : 1;
    const baseCharsPerSecond = currentLanguage === 'en' ? 15.5 : 14.5;
    const charsPerSecond = baseCharsPerSecond * safeRate;
    const startedAt = performance.now();
    const tick = () => {
      if (!activeSpeechTracking) return;
      const elapsedMs = performance.now() - startedAt;
      const charIndex = Math.floor((elapsedMs / 1000) * charsPerSecond);
      const segmentIndex = getSegmentIndexForChar(activeSpeechTracking.speechSegments, charIndex);
      if (segmentIndex >= 0) updateSpeechTrackingAtIndex(segmentIndex);
      activeSpeechTracking.fallbackTimerId = window.setTimeout(tick, 33);
    };
    tick();
  }

  function speakText(text, bubble = null) {
    if (!isVoiceOutputEnabled || !window.speechSynthesis || !text) return;
    speechTrackingToken += 1;
    clearSpeechTrackingVisual();
    window.speechSynthesis.cancel();
    const segmentSpans = ensureSpeechSegmentSpans(bubble);
    const speechSegments = buildSpeechSegmentMap(segmentSpans);
    const speechText = buildSpeechTextFromSegments(segmentSpans) || sanitizeTextForSpeech(text);
    if (!speechText) return;
    if (bubble && segmentSpans.length) {
      activeSpeechTracking = { bubble, segmentSpans, speechSegments, activeSegmentIndex: -1, hasRealBoundaryEvent: false, fallbackTimerId: 0, fallbackStartTimeoutId: 0 };
    }
    // "Langue vocale" (Parametres IA) prime sur la langue d'interface quand
    // elle est explicitement fixee a fr/en ; "auto" retombe sur currentLanguage.
    const activeLang = voiceLanguagePreference === 'auto'
      ? (currentLanguage === 'en' ? 'en' : 'fr')
      : voiceLanguagePreference;
    const utterance = new SpeechSynthesisUtterance(speechText);
    utterance.lang = activeLang === 'en' ? 'en-US' : 'fr-FR';
    utterance.voice = selectedTtsVoices[activeLang] || null;
    utterance.rate = 1.03;
    utterance.pitch = activeLang === 'en' ? 1.02 : 0.98;
    utterance.onboundary = (event) => {
      if (!activeSpeechTracking || typeof event?.charIndex !== 'number') return;
      activeSpeechTracking.hasRealBoundaryEvent = true;
      if (activeSpeechTracking.fallbackTimerId) { clearTimeout(activeSpeechTracking.fallbackTimerId); activeSpeechTracking.fallbackTimerId = 0; }
      const segmentIndex = getSegmentIndexForChar(activeSpeechTracking.speechSegments, event.charIndex);
      if (segmentIndex >= 0) updateSpeechTrackingAtIndex(segmentIndex);
    };
    utterance.onstart = () => {
      if (!activeSpeechTracking) return;
      activeSpeechTracking.fallbackStartTimeoutId = window.setTimeout(() => {
        if (!activeSpeechTracking || activeSpeechTracking.hasRealBoundaryEvent) return;
        startEstimatedSpeechTracking(utterance.rate || 1);
      }, 420);
    };
    utterance.onend = () => clearSpeechTrackingVisual();
    utterance.onerror = () => clearSpeechTrackingVisual();
    window.speechSynthesis.speak(utterance);
  }

  async function askAI(userText, fileContext = '', attachments = [], uploadMetadata = []) {
    const loading = addTypingMessage();
    const requestController = new AbortController();
    activeAssistantRequestController = requestController;
    setAssistantRequestRunning(true);
    try {
      const dateContext = getAssistantCurrentDateContext();
      const webSettings = assistantSettingsState.web || {};
      // Le contexte projet (RAG + mémoire) suit la CONVERSATION active, pas le
      // projet globalement selectionne : une discussion standalone (projectId
      // null) n'utilise donc aucun document ni mémoire de projet.
      const conversationProject = getProjectById(getActiveSession()?.projectId) || null;
      const ragCandidateProject = conversationProject;
      const ragContext = fileContext
        ? { context: '', events: [], status: 'file_context', selected: [], usedSources: [] }
        : { context: '', events: [], status: 'backend_orchestrated', selected: [], usedSources: [] };
      const knowledgeContext = ragContext.context || '';
      renderRagStatus(ragContext.status);
      loading._setReasoningPhase?.(i18n.reasoningComposing);

      const contextSections = [];
      if (fileContext) {
        const fileContextLabel = currentLanguage === 'en'
          ? 'Data extracted from local files:'
          : 'Donnees extraites de fichiers locaux :';
        contextSections.push(`${fileContextLabel}\n${fileContext}`);
      }
      if (knowledgeContext) {
        const knowledgeContextLabel = currentLanguage === 'en'
          ? 'Available document context:'
          : 'Contexte documentaire disponible :';
        contextSections.push(`${knowledgeContextLabel}\n${knowledgeContext}`);
      }
      const composedMessage = [
        ...contextSections,
        userText
      ].filter(Boolean).join('\n\n');
      const hasFileContext = Boolean(fileContext);
      const payloadAttachments = [
        ...uploadMetadata,
        ...attachments
      ];
      const payload = {
        message: composedMessage,
        messagePreview: userText,
        // .map garantit que seules role/content partent vers OpenRouter : les
        // metadonnees UI (ragSourcesUsed) restent strictement client-side.
        history: hasFileContext ? [] : chatHistory.slice(-apiHistoryWindow).map(({ role, content }) => ({ role, content })),
        conversationSummary: hasFileContext ? '' : normalizeSessionSummary(getActiveSession()?.summary),
        language: currentLanguage === 'en' ? 'en' : 'fr',
        currentDate: dateContext,
        mode: 'chat',
        sessionId: getActiveSession()?.id || '',
        projectId: conversationProject?.id || null,
        projectName: conversationProject?.name || '',
        projectMemory: conversationProject?.memory || '',
        ragScope: conversationProject?.ragScope || 'project',
        ...(conversationProject ? {
          ragEnabled: conversationProject.ragEnabled !== false,
          ragMaxPassages: Number(conversationProject.ragMaxPassages) || 5,
          ragUseGlobalLibrary: conversationProject.ragUseGlobalLibrary === true
        } : {}),
        pageUrl: window.location.href,
        hasFileContext,
        fileContextLength: fileContext.length,
        attachments: payloadAttachments,
        webSearchSettings: {
          tavilyEnabled: webSettings.tavilyEnabled !== false,
          economyMode: webSettings.economyMode !== false,
          expertMode: Boolean(webSettings.expertMode),
          maxResults: Math.max(1, Math.min(10, Number(webSettings.maxResults) || 3)),
          userPreference: isWebSearchActive ? 'preferred' : 'auto'
        },
        documentSettings: assistantSettingsState.documents || {},
        ragTelemetry: ragContext.events || [],
        webSearchQuery: userText,
        stream: STREAMING_ENABLED,
        compareModels: isCompareModelsEnabled()
      };
      assistantLog('debug', 'api_request', {
        historyMessages: payload.history.length,
        hasConversationSummary: Boolean(payload.conversationSummary),
        hasFileContext,
        fileContextLength: fileContext.length,
        fileContextPreview: fileContext.slice(0, 300),
        hasKnowledgeContext: Boolean(knowledgeContext),
        knowledgeContextLength: knowledgeContext.length,
        attachments: payloadAttachments.length,
        webSearchActive: false,
        webSearchManualToggle: isWebSearchActive,
        ragStatus: ragContext.status,
        ragEvents: ragContext.events?.length || 0,
        // Debug temporaire — diagnostic injection mémoire projet (a retirer une fois valide)
        projectId: payload.projectId,
        projectName: payload.projectName,
        projectMemoryLength: payload.projectMemory.length,
        ragChunksLength: ragContext.selected?.length || 0,
        includeGlobalLibrary: Boolean(conversationProject?.ragUseGlobalLibrary || assistantSettingsState.documents?.ragUseGlobalLibrary)
      });
      // Rendu incremental : la bulle assistant est creee au PREMIER delta
      // recu (le spinner reste affiche pendant la phase planners + RAG + web
      // cote Worker), puis se remplit au fil du flux.
      let liveStream = null;
      const data = await sendAssistantRequest(payload, requestController.signal, {
        onDelta: (accumulated) => {
          if (!liveStream) {
            loading.remove();
            liveStream = beginLiveBotMessage();
          }
          liveStream.update(accumulated);
        }
      });

      loading.remove();
      if (data.ok) {
        let cleanedReply = cleanAssistantReplyText(data.reply);
        const normalizedWebSources = data.web_search_performed && data.web_search_results?.length
          ? normalizeWebSearchResults(data.web_search_results)
          : [];
        if (normalizedWebSources.length) {
          cleanedReply = stripModelSourcesSection(cleanedReply);
          cleanedReply = stripUnsupportedCitationMarkers(cleanedReply, normalizedWebSources.length);
          assistantLog('debug', 'web_search_results', {
            count: normalizedWebSources.length,
            result1Title: data.web_search_results[0]?.title,
            result1Link: data.web_search_results[0]?.link,
            result2Title: data.web_search_results[1]?.title,
            result2Link: data.web_search_results[1]?.link,
            deterministicWebReply: Boolean(data.deterministic_web_reply),
            debugWeb: Boolean(data.debug_web)
          });
        } else {
          cleanedReply = stripUnsupportedCitationMarkers(cleanedReply, 0);
        }
        // Citations documentaires du Knowledge Orchestrator (Worker). Il
        // etiquette ses passages [K1], [K2]... (knowledge/contextBuilder.js) et
        // le modele les reprend tels quels ; faute de mapping cote client, ces
        // marqueurs restaient affiches bruts. Tout le pipeline de citations du
        // front est deja construit autour de [S1], [S2] : on normalise donc
        // K -> S et on alimente usedSources avec les citations renvoyees, ce qui
        // reactive l'affichage existant (nom reel du document + panneau
        // Sources) sans dupliquer la machinerie.
        const knowledgeCitations = Array.isArray(data.knowledge_citations) ? data.knowledge_citations : [];
        if (knowledgeCitations.length) {
          cleanedReply = cleanedReply.replace(/\[K(\d{1,3})\]/gi, '[S$1]');
          ragContext.usedSources = knowledgeCitations
            .map((citation) => {
              const id = Number(String(citation.id || '').replace(/^K/i, ''));
              if (!Number.isFinite(id) || id <= 0) return null;
              return {
                id,
                documentName: citation.title || citation.source || 'Document',
                documentType: citation.source || '',
                locators: [],
                documentId: citation.document_id || '',
                url: citation.url || ''
              };
            })
            .filter(Boolean);
        }
        cleanedReply = stripUnsupportedRagCitationMarkers(cleanedReply, ragContext.usedSources?.map((source) => source.id) || []);
        // Le bloc "Sources utilisees" ne doit refleter que les [Sx] reellement
        // presents dans le texte final, jamais l'ensemble des candidats retrouves
        // par le RAG (qui peuvent etre plus larges que ce que le modele a cite).
        const citedSourceIds = extractCitedSourceIds(cleanedReply);
        const validCitedSources = (ragContext.usedSources || []).filter((source) => citedSourceIds.has(source.id));
        if (data.web_search_requested && !data.web_search_performed && data.web_search_error) {
          const searchErrorNote = currentLanguage === 'en'
            ? `\n\n**Web search status**\nThe live web search could not be completed: ${data.web_search_error}.`
            : `\n\n**Statut recherche web**\nLa recherche web temps réel n’a pas pu aboutir : ${data.web_search_error}.`;
          cleanedReply += searchErrorNote;
        }
        // Flux SSE : la bulle existe deja et contient le texte brut streame —
        // on la finalise en place avec le texte nettoye (citations, sources).
        // Sinon (reponse JSON classique), animation historique.
        const botBubble = liveStream
          ? liveStream.finalize(cleanedReply)
          : await addStreamingBotMessage(cleanedReply);
        const displaySources = validCitedSources.length && isRagCitationsDisplayEnabled(ragCandidateProject) ? validCitedSources : [];
        if (data.web_search_performed && data.web_search_results?.length) {
          appendWebSearchSources(botBubble, data.web_search_results);
        }
        if (displaySources.length) {
          appendRagSources(botBubble, displaySources);
        }
        // Réponse en streaming : remplace ici aussi les [S1]/[1] par le nom de la
        // source (le chemin addMessage ne couvre que le rechargement d'historique).
        replaceCitationsWithSourceNames(botBubble, displaySources, normalizedWebSources);
        attachSourcesPanelTrigger(botBubble, { ragSources: displaySources, webSources: normalizedWebSources });
        markBubbleRegenerable(botBubble);
        const servedModel = data.resolved_model || data.model || '';
        const answeredAt = Date.now();
        showBubbleModel(botBubble, servedModel, answeredAt);
        speakText(cleanedReply, botBubble);
        chatHistory.push({
          role: 'assistant',
          content: cleanedReply,
          ...(servedModel ? { model: servedModel } : {}),
          at: answeredAt,
          ...(displaySources.length ? { ragSourcesUsed: displaySources } : {}),
          ...(normalizedWebSources.length ? { webSourcesUsed: normalizedWebSources } : {})
        });
        // Comparaison multi-modele (opt-in, cf. isCompareModelsEnabled()) :
        // second appel best-effort cote worker (reply_alt absent si echoue ou si
        // le reglage est desactive). Rendu volontairement minimal — une simple
        // bulle bot supplementaire prefixee d'un en-tete markdown identifiant le
        // modele, sans regenerer/lire a voix haute/suggestions dedies (portee
        // MVP : comparer visuellement les deux textes, rien de plus).
        if (data.reply_alt) {
          const altHeader = currentLanguage === 'en'
            ? `**🔄 Second opinion — ${data.model_alt || 'alternate model'}**\n\n`
            : `**🔄 Deuxième avis — ${data.model_alt || 'modèle alternatif'}**\n\n`;
          const altText = altHeader + data.reply_alt;
          // Reference croisee sur botBubble : regenerateLastAssistantReply()
          // ne supprime que la bulle qu'on lui passe explicitement (bubble.
          // remove()) — sans ce lien, regenerer laisserait cette bulle "second
          // avis" orpheline dans le DOM apres suppression de la bulle
          // principale. Cf. le nettoyage ajoute dans regenerateLastAssistantReply.
          botBubble._altBubble = addMessage('bot', altText);
          chatHistory.push({ role: 'assistant', content: altText, isAltReply: true });
        }
        persistActiveConversation();
        window.DBSMemory?.offer(userText, conversationProject?.id, botBubble);
      } else {
        assistantLog('warn', 'api_error', {
          httpStatus: data.httpStatus || 0,
          error: data.error || 'unknown_api_error',
          diagnostic: data.diagnostic || null
        });
        const isOpenRouterExhausted = data.error === 'openrouter_error';
        const ragExcerpts = Array.isArray(ragContext.selected) ? ragContext.selected : [];
        let msg;
        if (isOpenRouterExhausted && ragExcerpts.length) {
          // Le moteur de generation (Model Router / OpenRouter) est limite,
          // mais le RAG a bien trouve des sources pertinentes : on produit
          // une reponse minimale de secours (titre court, 3-5 points cles,
          // sources utilisees) plutot que de laisser l'utilisateur sans rien.
          const topExcerpts = ragExcerpts.slice(0, 5);
          const keyPoints = topExcerpts
            .map((item) => `- ${truncateText(String(item.chunk || '').replace(/\s+/g, ' ').trim(), 160)}`)
            .join('\n');
          const sourcesList = topExcerpts
            .map((item) => item.doc?.name || '')
            .filter(Boolean)
            .filter((name, index, arr) => arr.indexOf(name) === index)
            .map((name) => `- ${name}`)
            .join('\n');
          msg = [
            i18n.openRouterLimited,
            '',
            `### ${i18n.openRouterFallbackTitle}`,
            '',
            `#### ${i18n.openRouterFallbackKeyPoints}`,
            keyPoints,
            ...(sourcesList ? ['', `#### ${i18n.openRouterFallbackSources}`, sourcesList] : []),
            '',
            `_${i18n.openRouterFallbackMention}_`
          ].join('\n');
        } else if (isOpenRouterExhausted) {
          msg = i18n.openRouterLimited;
        } else {
          msg = formatAssistantApiError(data);
        }
        markBubbleRegenerable(addMessage('bot', msg));
        chatHistory.push({ role: 'assistant', content: msg });
        persistActiveConversation();
      }
    } catch (e) {
      const wasAborted = e?.name === 'AbortError';
      assistantLog('error', 'api_request_failed', {
        reason: wasAborted ? 'request_aborted' : (e?.message || 'network_error'),
        status: e?.status || 0
      });
      if (loading) loading.remove();

      setWebSearchInProgress(false);

      const message = wasAborted ? i18n.requestStopped : i18n.assistantDown;
      addMessage('bot', message);
      chatHistory.push({ role: 'assistant', content: message });
      persistActiveConversation();
    } finally {
      if (activeAssistantRequestController === requestController) {
        activeAssistantRequestController = null;
      }
      setAssistantRequestRunning(false);
    }
  }

  function resolveAssistantSubmissionText(rawText, fileContext) {
    const text = String(rawText || '').trim();
    const hasFileContext = String(fileContext || '').trim().length > 0;
    const hasPendingAttachments = pendingVisionAttachments.length > 0 || pendingUploadMetadata.length > 0 || pendingAttachmentPreviews.length > 0;
    if (text) return { canSubmit: true, visibleText: text, promptText: text };
    if (hasFileContext || hasPendingAttachments) {
      return {
        canSubmit: true,
        visibleText: i18n.sendWithoutTextWithFiles,
        promptText: i18n.sendWithoutTextWithFiles
      };
    }
    return { canSubmit: false, visibleText: '', promptText: '' };
  }

  function resizeAssistantComposer() {
    if (!input || input.tagName !== 'TEXTAREA') return;
    input.style.height = 'auto';
    const nextHeight = Math.min(input.scrollHeight, 156);
    input.style.height = `${Math.max(34, nextHeight)}px`;
  }

  window.DBSRenderMarkdown = (text) => renderMarkdownToHtml(normalizeAssistantMarkdown(text));
  window.DBSAssistantProject = () => getProjectById(getActiveSession()?.projectId) || null;

  window.DBSAgentQuestion = () => chatHistory.at(-1)?.agentQuestion || null;

  // Mode Agent (scripts/agent-mode.js) : la réponse rejoint la discussion qui a lancé la mission.
  async function askAgent(objective, fileContext = '', uploadMetadata = []) {
    const session = getActiveSession();
    const project = window.DBSAssistantProject();
    // Le message envoyé juste après une question de l'agent est sa réponse.
    const pending = chatHistory.at(-2)?.agentQuestion || null;
    const controller = new AbortController();
    activeAssistantRequestController = controller;
    setAssistantRequestRunning(true);
    let fallback = false;
    try {
      const outcome = await window.DBSAgent.run({
        objective: pending?.objective || objective,
        clarification: pending ? { question: pending.question, answer: objective } : undefined,
        project,
        attachedText: fileContext || undefined,
        previous: getPreviousMissionTools(),
        conversationSummary: normalizeSessionSummary(session?.summary),
        history: chatHistory.slice(0, -1).slice(-8).map(({ role, content }) => ({ role, content: String(content || '').slice(0, 5000) })),
        controller
      });
      // Refusé avant de démarrer (limite, panne) : la discussion répond à sa place.
      if (outcome.error && !outcome.run) { fallback = true; return; }
      // « Citations des sources » désactivé : les documents ne sont ni cités ni listés.
      let answer = outcome.answer;
      let sources = outcome.sources;
      if (!outcome.error && sources?.length && !isRagCitationsDisplayEnabled(project)) {
        // Mails, agenda et mémoire restent cités : le réglage ne vise que les documents.
        sources = sources.filter((source) => getRagSourceType(source) !== 'document');
        answer = stripUnsupportedRagCitationMarkers(answer, sources.map((source) => source.id));
      }
      const entry = { role: 'assistant', content: outcome.error || answer };
      if (sources?.length) entry.ragSourcesUsed = sources;
      if (outcome.webSources?.length) entry.webSourcesUsed = outcome.webSources;
      // Mission interrompue après la réponse : la question reste ouverte pour réessayer.
      const question = outcome.question || (outcome.error ? pending : null);
      if (question) entry.agentQuestion = question;
      if (outcome.run) entry.agentRun = outcome.run;
      if (getActiveSession()?.id === session?.id) {
        const bubble = addMessage('bot', entry.content, { ragSourcesUsed: sources, webSourcesUsed: outcome.webSources });
        attachAgentRun(bubble, outcome.run, entry.content);
        chatHistory.push(entry);
        persistActiveConversation();
        // Comme en discussion : réponse lue à voix haute et mémoire proposée.
        if (!outcome.error && !question) {
          speakText(entry.content, bubble);
          window.DBSMemory?.offer(objective, project?.id, bubble);
        }
      } else if (session) {
        session.history = normalizeHistory([...session.history, entry]);
        saveSessionsState();
      }
    } finally {
      if (activeAssistantRequestController === controller) activeAssistantRequestController = null;
      setAssistantRequestRunning(false);
      if (fallback) askAI(objective, fileContext, [], uploadMetadata);
    }
  }

  // Outils de la mission qui vient de répondre : « cherche la suite » doit la poursuivre.
  function getPreviousMissionTools() {
    // Les trois dernières réponses : un message de limite ou de panne ne coupe pas le fil.
    const last = chatHistory.filter((entry) => entry.role === 'assistant').slice(-3).findLast((entry) => entry.agentRun);
    return (last?.agentRun?.steps || []).map((step) => step.tool);
  }

  // true : mission ; false : discussion ; null : la personne a arrêté ou changé de conversation.
  async function chooseAgent(text, hasFile, hasImage) {
    // Une image demande la vision : elle reste en discussion.
    if (!window.DBSAgent || hasImage) return false;
    if (chatHistory.at(-2)?.agentQuestion) return true;
    const previous = getPreviousMissionTools();
    const followsAccounts = previous.some((tool) => ['read_mail', 'open_mail', 'read_calendar'].includes(tool));
    if (text.length < 15 && !followsAccounts) return false;
    const session = getActiveSession();
    const project = window.DBSAssistantProject();
    const controller = new AbortController();
    activeAssistantRequestController = controller;
    setAssistantRequestRunning(true);
    const decided = await window.DBSAgent.classify(text, { projectId: project?.id || '', hasFile, previous, signal: controller.signal });
    if (activeAssistantRequestController === controller) activeAssistantRequestController = null;
    setAssistantRequestRunning(false);
    if (controller.signal.aborted || getActiveSession()?.id !== session?.id) return null;
    // Sans réponse du tri, les tournures reconnues prennent le relais.
    const intent = window.DBSAgentIntent;
    return decided ?? (followsAccounts || Boolean(intent?.isMission(text) && (project || hasFile || intent.aboutDocuments(text))));
  }

  document.getElementById('ai-assistant-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (activeAssistantRequestController) return;
    const fileContext = pendingFileContext;
    const submission = resolveAssistantSubmissionText(input.value, fileContext);
    if (!submission.canSubmit) return;
    setLibraryViewOpen(false);
    const visibleText = submission.visibleText;
    addMessage('user', visibleText);
    // hadAttachments : consommé par regenerateLastAssistantReply — un tour
    // avec fichiers/pièces jointes ne peut pas être régénéré à l'identique
    // (le contexte extrait n'est pas conservé dans l'historique).
    const submissionHadAttachments = Boolean(fileContext || pendingVisionAttachments.length || pendingUploadMetadata.length);
    chatHistory.push({
      role: 'user',
      content: visibleText,
      ...(submissionHadAttachments ? { hadAttachments: true } : {})
    });
    persistActiveConversation();
    input.value = '';
    resizeAssistantComposer();
    const attachments = pendingVisionAttachments.slice(0, maxLocalFilesPerPrompt);
    const uploadMetadata = pendingUploadMetadata.slice(0, maxLocalFilesPerPrompt);
    pendingFileContext = '';
    pendingFileNames = [];
    pendingFileContextBlocks = [];
    pendingUploadMetadata = [];
    pendingAttachmentPreviews = [];
    pendingLibraryDocumentNames = [];
    pendingVisionAttachments = [];
    const attachedFiles = Array.from(pendingAttachmentFiles.values()).filter(Boolean);
    pendingAttachmentFiles.clear();
    renderPendingAttachmentPreviews();
    if (fileInput) fileInput.value = '';
    if (attachedFiles.length) indexAttachedFiles(attachedFiles, window.DBSAssistantProject()?.id || null);
    // L'assistant décide seul : mission dans un projet, ou réponse à sa propre question.
    chooseAgent(submission.promptText, Boolean(fileContext), attachments.length > 0).then((useAgent) => {
      if (useAgent === null) return;
      if (useAgent) askAgent(submission.promptText, fileContext, uploadMetadata);
      else askAI(submission.promptText, fileContext, attachments, uploadMetadata);
    });
  });

  if (input) {
    resizeAssistantComposer();
    input.addEventListener('input', resizeAssistantComposer);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        const form = document.getElementById('ai-assistant-form');
        if (form?.requestSubmit) form.requestSubmit();
        else form?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      }
    });
  }

  if (ttsButton) {
    ttsButton.addEventListener('click', () => {
      isVoiceOutputEnabled = !isVoiceOutputEnabled;
      setTtsState(isVoiceOutputEnabled);
      if (!isVoiceOutputEnabled && window.speechSynthesis) {
        speechTrackingToken += 1;
        window.speechSynthesis.cancel();
        clearSpeechTrackingVisual();
      }
    });
  }

  if (micButton) {
    if (!speechRecognition) {
      micButton.disabled = true;
      micButton.dataset.speechUnsupported = '1';
      micButton.title = i18n.speechUnsupported;
      micButton.setAttribute('aria-label', i18n.speechUnsupported);
    } else {
      micButton.addEventListener('click', () => { if (isListening) speechRecognition.stop(); else speechRecognition.start(); });
      speechRecognition.onstart = () => { isListening = true; setMicState(true); };
      speechRecognition.onend = () => { isListening = false; setMicState(false); };
      speechRecognition.onerror = () => { isListening = false; setMicState(false); };
      speechRecognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (!transcript) return;
        input.value = transcript;
        resizeAssistantComposer();
        input.focus();
      };
    }
  }

  // Applique les Parametres IA (voix auto, micro, densite, sources,
  // suggestions) une premiere fois au chargement, puis a chaque changement de
  // session d'authentification (connexion, ou hydratation tardive des
  // preferences serveur via /auth/preferences).
  applyAssistantUiPreferences();
  document.addEventListener('dbs-auth-changed', applyAssistantUiPreferences);

  // Page dediee /chat.html : le chatbot n'est plus une bulle flottante mais
  // occupe toute la page, ouverte et maximisee automatiquement une fois la
  // session confirmee (voir chat.html). Sur les AUTRES pages, la bulle
  // devient un simple lien : elle redirige vers /chat.html si connecte, ou
  // ouvre la modale de connexion sinon (qui redirige elle-meme vers /chat.html
  // apres connexion, cf. cloudflare/auth.js + dbs-auth.js).
  const isChatPage = document.body.classList.contains('chat-page');

  if (launcherButton && panel) {
    launcherButton.addEventListener('click', () => {
      if (!isChatPage) {
        window.location.href = '/chat.html';
        return;
      }
      // Sur chat.html, vérifier l'authentification avant d'ouvrir le panel
      const isAuthenticated = window.DBSAuth?.isAuthenticated?.();
      if (!isAuthenticated) {
        window.DBSAuth?.openAuthModal?.();
        return;
      }
      const isOpening = !panel.classList.contains('is-open');
      if (isOpening) placePanelInCurrentViewport();
      setAssistantPanelOpen(isOpening);
      updateScrollBottomButton();
    });

    // Poignée visible pour rabattre/dérouler le bouton sur le côté de l'écran.
    // Insérée dynamiquement pour fonctionner sur toutes les pages, que le
    // bouton soit déjà présent dans le HTML statique ou injecté par ce script.
    let collapseHandle = document.getElementById('ai-assistant-collapse-handle');
    if (!collapseHandle) {
      collapseHandle = document.createElement('button');
      collapseHandle.id = 'ai-assistant-collapse-handle';
      collapseHandle.className = 'ai-assistant-collapse-handle';
      collapseHandle.type = 'button';
      collapseHandle.innerHTML = '<span aria-hidden="true"></span>';
      launcherButton.insertAdjacentElement('afterend', collapseHandle);
    }
    const collapseLabel = currentLanguage === 'en' ? 'Tuck the assistant to the side' : "Rabattre l'assistant sur le côté";
    const expandLabel = currentLanguage === 'en' ? 'Bring the assistant back' : "Déplier l'assistant";

    const applyCollapseState = (collapsed) => {
      launcherButton.classList.toggle('is-collapsed', collapsed);
      collapseHandle.classList.toggle('is-collapsed', collapsed);
      const label = collapsed ? expandLabel : collapseLabel;
      collapseHandle.title = label;
      collapseHandle.setAttribute('aria-label', label);
      collapseHandle.setAttribute('aria-pressed', String(collapsed));
    };

    collapseHandle.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      const collapsed = !launcherButton.classList.contains('is-collapsed');
      applyCollapseState(collapsed);
    });


    // Le bouton se déplace n'importe où sur la page : on le fait glisser, la fiche (poignée) disparaît et il ne
    // reste qu'un petit bouton rond. Déposé contre le bord gauche ou droit, il redevient une fiche collée à ce
    // bord. Un simple appui l'ouvre toujours. La position n'est pas conservée : à chaque chargement, la fiche revient à sa place d'arrivée.
    (function setupLauncherDrag() {
      const SIZE = 48;
      const MARGIN = 8;
      const THRESHOLD = 8;
      const SNAP = 48;
      const GAP = 12;
      const root = document.documentElement;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
      let drag = null;
      let suppressClick = false;
      const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));
      const bounds = () => ({
        minLeft: MARGIN,
        maxLeft: root.clientWidth - SIZE - MARGIN,
        minTop: MARGIN,
        maxTop: root.clientHeight - SIZE - MARGIN
      });
      // Centre vertical de la fiche collée à un bord : toujours dans l'écran, avec la même marge.
      const edgeRange = () => ({ min: MARGIN + SIZE / 2, max: root.clientHeight - MARGIN - SIZE / 2 });
      const nearEdge = (x) => {
        if (x < SNAP) return 'left';
        return root.clientWidth - (x + SIZE) < SNAP ? 'right' : null;
      };
      const showHint = (side) => {
        if (side) root.dataset.edgeHint = side;
        else delete root.dataset.edgeHint;
      };
      const place = (left, top) => {
        const b = bounds();
        const x = clamp(left, b.minLeft, b.maxLeft);
        const y = clamp(top, b.minTop, b.maxTop);
        root.style.setProperty('--ai-fab-left', `${x}px`);
        root.style.setProperty('--ai-fab-top', `${y}px`);
        if (!launcherButton.classList.contains('is-free')) {
          // Devenu libre, le bouton ne doit plus rester « rabattu » sur le côté.
          applyCollapseState(false);
          delete root.dataset.aiEdge;
          launcherButton.classList.add('is-free');
          collapseHandle.classList.add('is-free');
        }
        return { x, y };
      };
      // Évite de se superposer à l'onglet de la carte de visite quand il est collé au même bord.
      const clearOfOtherTab = (side, centerY) => {
        const other = document.getElementById('hero-tab');
        if (!other || other.hidden || other.dataset.edge !== side) return centerY;
        const rect = other.getBoundingClientRect();
        const need = SIZE / 2 + GAP;
        if (centerY <= rect.top - need || centerY >= rect.bottom + need) return centerY;
        const { min, max } = edgeRange();
        const free = [rect.top - need, rect.bottom + need].filter((value) => value >= min && value <= max);
        if (!free.length) return centerY;
        return free.reduce((a, b) => (Math.abs(a - centerY) <= Math.abs(b - centerY) ? a : b));
      };
      const applyEdge = (side, centerY) => {
        const { min, max } = edgeRange();
        const y = clamp(centerY, min, max);
        root.dataset.aiEdge = side;
        root.style.setProperty('--ai-dock-top', `${y}px`);
        launcherButton.classList.remove('is-free', 'is-dragging');
        collapseHandle.classList.remove('is-free');
        return y;
      };
      // Le bouton rond redevient la fiche collée au bord où on l'a déposé, à la même hauteur.
      const dockTo = (side, centerY, from) => {
        const y = applyEdge(side, clearOfOtherTab(side, centerY));
        applyCollapseState(false);
        if (!from || reduceMotion.matches || !launcherButton.animate) return;
        const to = launcherButton.getBoundingClientRect();
        const options = { duration: 360, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' };
        launcherButton.animate([
          { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) translateY(-50%)` },
          { transform: 'translate(0px, 0px) translateY(-50%)' }
        ], options);
        collapseHandle.animate([
          { opacity: 0, transform: `translate(${side === 'left' ? '-' : ''}70%, -50%)` },
          { opacity: 1, transform: 'translate(0%, -50%)' }
        ], options);
      };
      // Arrivée, à chaque chargement (écran de 1024 px ou plus) : fiche dépliée au bord droit, à la hauteur du titre
      // sur l'accueil (repère --hero-anchor-y, posé par hero-card.js), à mi-hauteur ailleurs.
      const arrive = () => {
        try {
          localStorage.removeItem('ai-assistant-collapsed');
          localStorage.removeItem('ai-assistant-launcher-position');
        } catch (error) { /* stockage indisponible */ }
        if (!window.matchMedia('(min-width: 1024px)').matches) return;
        root.dataset.aiEdge = 'right';
        root.style.setProperty('--ai-dock-top', 'var(--hero-anchor-y, 50%)');
        applyCollapseState(false);
      };
      // Au redimensionnement, un bouton déplacé pendant la visite reste dans l'écran.
      const keepVisible = () => {
        if (!launcherButton.classList.contains('is-free')) return;
        const rect = launcherButton.getBoundingClientRect();
        place(rect.left, rect.top);
      };

      const onMove = (event) => {
        if (!drag || event.pointerId !== drag.id) return;
        if (!drag.moving) {
          if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < THRESHOLD) return;
          drag.moving = true;
          launcherButton.classList.add('is-dragging');
        }
        event.preventDefault();
        drag.last = place(event.clientX - drag.offsetX, event.clientY - drag.offsetY);
        drag.edge = nearEdge(drag.last.x);
        showHint(drag.edge);
      };
      const onEnd = (event) => {
        if (!drag || event.pointerId !== drag.id) return;
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onEnd);
        window.removeEventListener('pointercancel', onEnd);
        if (drag.moving) {
          showHint(null);
          if (drag.last && drag.edge) dockTo(drag.edge, drag.last.y + SIZE / 2, launcherButton.getBoundingClientRect());
          suppressClick = true;
          setTimeout(() => { suppressClick = false; }, 400);
        }
        launcherButton.classList.remove('is-dragging');
        drag = null;
      };
      const onDown = (event) => {
        if (drag || (event.pointerType === 'mouse' && event.button !== 0)) return;
        const rect = launcherButton.getBoundingClientRect();
        drag = {
          id: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          offsetX: clamp(event.clientX - rect.left, 0, SIZE),
          offsetY: clamp(event.clientY - rect.top, 0, SIZE),
          moving: false
        };
        // Écoute sur la fenêtre : le suivi continue même quand la poignée disparaît pendant le glissement.
        window.addEventListener('pointermove', onMove, { passive: false });
        window.addEventListener('pointerup', onEnd);
        window.addEventListener('pointercancel', onEnd);
      };

      launcherButton.addEventListener('pointerdown', onDown);
      collapseHandle.addEventListener('pointerdown', onDown);
      // Un glissement ne doit ni ouvrir l'assistant ni le rabattre.
      document.addEventListener('click', (event) => {
        if (!suppressClick || !(launcherButton.contains(event.target) || collapseHandle.contains(event.target))) return;
        event.preventDefault();
        event.stopPropagation();
        suppressClick = false;
      }, true);
      window.addEventListener('resize', keepVisible);
      // Retour arrière : la page restaurée depuis le cache repart elle aussi de l'arrivée.
      window.addEventListener('pageshow', (event) => { if (event.persisted) window.location.reload(); });
      arrive();
    })();
  }

  if (closeButton && panel) {
    closeButton.addEventListener('click', () => {
      if (isChatPage) {
        window.DBSAuth?.requestLogout?.();
        return;
      }
      setAssistantExpanded(false);
      setAssistantPanelOpen(false);
      updateScrollBottomButton();
    });
  }

  if (isChatPage) {
    const chatGate = document.querySelector('[data-chat-gate]');
    const openChatPageAssistant = () => {
      if (!window.DBSAuth?.isAuthenticated?.()) return;
      if (chatGate) chatGate.hidden = true;
      placePanelInCurrentViewport();
      setAssistantPanelOpen(true);
      setAssistantExpanded(true);
      updateScrollBottomButton();
      applyPendingChatPrompt();
    };
    document.addEventListener('dbs-auth-changed', openChatPageAssistant);
    openChatPageAssistant();
  }

  // Pre-remplissage depuis profile.html ("Tester dans le chat", onglet
  // Compagnon IA) : suggere une question adaptee au compagnon choisi SANS
  // l'envoyer automatiquement — l'utilisateur garde la main. Cle a usage
  // unique (consommee immediatement) pour ne jamais re-remplir le champ au
  // prochain chargement de la page.
  function applyPendingChatPrompt() {
    if (!input) return;
    let pending = '';
    try {
      pending = localStorage.getItem('dbs_pending_chat_prompt') || '';
      if (pending) localStorage.removeItem('dbs_pending_chat_prompt');
    } catch (_) { pending = ''; }
    if (!pending || input.value.trim()) return;
    input.value = pending;
    resizeAssistantComposer();
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }

  if (expandButton && panel) {
    expandButton.addEventListener('click', () => setAssistantExpanded(!panel.classList.contains('is-expanded')));
  }

  // Bouton « Réduire » : rabat le panneau ouvert en une pastille verticale
  // ancrée au bord droit de l'écran, sans fermer la conversation ni (sur
  // chat.html) déclencher la déconnexion. Un clic sur la pastille restaure le
  // panneau dans l'état où il était (agrandi ou flottant). Pendant la
  // réduction, on masque le launcher robot via body.ai-assistant-minimized
  // pour ne pas offrir deux affordances de réouverture concurrentes.
  if (reduceButton && panel) {
    let restorePill = document.getElementById('ai-assistant-restore-pill');
    if (!restorePill) {
      restorePill = document.createElement('button');
      restorePill.id = 'ai-assistant-restore-pill';
      restorePill.className = 'ai-assistant-restore-pill';
      restorePill.type = 'button';
      restorePill.innerHTML = '<img src="/assets/images/logo/AI.png" alt="" width="30" height="32" aria-hidden="true">';
      document.body.appendChild(restorePill);
    }
    restorePill.title = i18n.reduceRestoreTitle;
    restorePill.setAttribute('aria-label', i18n.reduceRestoreTitle);

    let wasExpandedBeforeReduce = false;

    const minimizeAssistant = () => {
      wasExpandedBeforeReduce = panel.classList.contains('is-expanded');
      document.body.classList.add('ai-assistant-minimized');
      setAssistantPanelOpen(false);
      restorePill.classList.add('is-visible');
      updateScrollBottomButton();
    };

    const restoreAssistant = () => {
      document.body.classList.remove('ai-assistant-minimized');
      restorePill.classList.remove('is-visible');
      placePanelInCurrentViewport();
      setAssistantPanelOpen(true);
      if (wasExpandedBeforeReduce) setAssistantExpanded(true);
      updateScrollBottomButton();
    };

    reduceButton.addEventListener('click', minimizeAssistant);
    restorePill.addEventListener('click', restoreAssistant);
  }

  let isWebSearchActive = false;
  let isWebSearchInProgress = false;

  function setWebSearchState(active) {
    isWebSearchActive = active;
    if (webSearchButton) {
      webSearchButton.classList.toggle('is-active', active);
      webSearchButton.setAttribute('aria-pressed', String(active));
      updateWebSearchButtonLabel();
    }
  }

  function setWebSearchInProgress(inProgress) {
    isWebSearchInProgress = inProgress;
    if (webSearchButton) {
      webSearchButton.classList.toggle('is-loading', inProgress);
      webSearchButton.disabled = inProgress;
      updateWebSearchButtonLabel();
    }
  }

  function updateWebSearchButtonLabel() {
    if (!webSearchButton) return;
    if (isWebSearchInProgress) {
      webSearchButton.title = i18n.webSearching;
      webSearchButton.setAttribute('aria-label', i18n.webSearching);
    } else {
      webSearchButton.title = i18n.webSearch;
      webSearchButton.setAttribute('aria-label', i18n.webSearch);
    }
  }

  if (webSearchButton) {
    webSearchButton.addEventListener('click', () => {
      if (!isWebSearchInProgress) {
        setWebSearchState(!isWebSearchActive);
      }
    });
  }

  document.addEventListener('translationCompleted', (event) => applyAssistantLanguage(event.detail?.language));

  loadProjectsState();
  loadAssistantSettingsState();
  applyAssistantLanguage(currentLanguage);
  loadKnowledgeLibrary();
  setupPanelDrag();
  loadPanelSize();
  loadPanelPosition();
  loadSidebarSectionState();
  ensureSessionState();
  ensureProjectLinks();
  renderSessionOptions();
  renderProjectList();
  renderCurrentConversation();
});
