/**
 * Script pour la page du blog Le coin Digital
 * Version corrigée pour les problèmes de pagination et de changement de langue
 * Avec ajout du bouton de réinitialisation de recherche
 */
document.addEventListener('DOMContentLoaded', function() {
  // Référence aux éléments de recherche et filtrage
  const searchInput = document.getElementById('blog-search');
  const categorySelect = document.getElementById('category-select');
  const yearSelect = document.getElementById('year-select');
  const articlesGrid = document.querySelector('.articles-grid');
  const articleCards = document.querySelectorAll('.blog-card');
  const paginationContainer = document.querySelector('.blog-pagination');
  const languageButton = document.getElementById('switch-to-fr') || document.getElementById('switch-to-en');
  const searchButton = document.getElementById('search-btn');
  
  // === Gestion du bouton de recherche/effacement ===
  if (searchInput && searchButton) {
    const searchIcon = searchButton.querySelector('.icon-search');
    
    if (searchIcon) {
      // État initial
      updateSearchButtonState();
      
      // Surveiller les changements dans le champ de recherche
      searchInput.addEventListener('input', updateSearchButtonState);
      
      // Gérer le clic sur le bouton
      searchButton.addEventListener('click', function(e) {
        e.preventDefault();
        
        // Si le champ contient du texte, l'effacer
        if (searchInput.value.length > 0) {
          searchInput.value = '';
          updateSearchButtonState();
          
          // Déclencher l'événement input pour mettre à jour les résultats
          const inputEvent = new Event('input', { bubbles: true });
          searchInput.dispatchEvent(inputEvent);
        }
      });
      
      // Fonction pour mettre à jour l'état du bouton
      function updateSearchButtonState() {
        if (searchInput.value.length > 0) {
          // Champ avec du texte -> montrer une croix (X)
          searchIcon.textContent = '✕';
          searchButton.setAttribute('aria-label', 'Effacer la recherche');
        } else {
          // Champ vide -> montrer l'icône de recherche
          searchIcon.textContent = '🔍';
          searchButton.setAttribute('aria-label', 'Rechercher');
        }
      }
    } else {
      console.error("L'élément .icon-search n'a pas été trouvé dans le bouton de recherche");
    }
  }
  
  // Année d'une carte, lue dans sa date (ex. « Prospective • Décembre 2026 »)
  function getCardYear(card) {
    const dateElement = card.querySelector('.blog-card-date');
    const match = dateElement ? dateElement.textContent.match(/\b(20\d{2})\b/) : null;
    return match ? match[1] : '';
  }

  // Remplit le filtre par année avec les années présentes dans les cartes (la plus récente d'abord)
  function populateYearFilter() {
    if (!yearSelect) {
      return;
    }
    const counts = {};
    articleCards.forEach((card) => {
      const year = getCardYear(card);
      if (year) {
        counts[year] = (counts[year] || 0) + 1;
      }
    });
    Object.keys(counts).sort((a, b) => b - a).forEach((year) => {
      const option = document.createElement('option');
      option.value = year;
      option.textContent = `${year} (${counts[year]})`;
      yearSelect.appendChild(option);
    });
  }

  populateYearFilter();

  // Année gardée dans l'adresse (?annee=2025) : la page filtrée peut être partagée ou rechargée
  function setYearInUrl(year) {
    if (!history.replaceState) {
      return;
    }
    const url = new URL(window.location.href);
    if (year && year !== 'all') {
      url.searchParams.set('annee', year);
    } else {
      url.searchParams.delete('annee');
    }
    history.replaceState(null, '', url);
  }

  if (yearSelect) {
    const yearFromUrl = new URLSearchParams(window.location.search).get('annee');
    if (yearFromUrl && Array.from(yearSelect.options).some((option) => option.value === yearFromUrl)) {
      yearSelect.value = yearFromUrl;
    } else if (yearFromUrl !== null) {
      setYearInUrl('all'); // année inconnue : on nettoie l'adresse
    }
  }

  // Variables pour suivre l'état
  let articlesContent = {}; // Contenu complet des articles (chargé depuis JSON)
  let currentPage = 1;      // Suivre la page de pagination actuelle

  // Gestion des ancres de pagination (ex: #page-2)
  function getPageFromHash() {
    const match = window.location.hash.match(/^#page-(\d+)$/);
    return match ? parseInt(match[1], 10) : null;
  }

  function setPageHash(pageNumber) {
    const nextHash = `#page-${pageNumber}`;
    if (window.location.hash !== nextHash) {
      if (history.replaceState) {
        history.replaceState(null, '', nextHash);
      } else {
        window.location.hash = nextHash;
      }
    }
  }

  function scrollToPageAnchor() {
    const anchor = document.getElementById('filtres') ||
      document.querySelector('.blog-filters');
    if (anchor) {
      const header = document.querySelector('.site-header');
      const headerOffset = header ? header.offsetHeight + 16 : 16;
      const anchorTop = anchor.getBoundingClientRect().top + window.pageYOffset;
      const scrollTarget = Math.max(anchorTop - headerOffset, 0);
      window.scrollTo({ top: scrollTarget, behavior: 'smooth' });
    }
  }
  
  // Charger le contenu des articles au démarrage (page depuis l'ancre si dispo)
  const initialPage = getPageFromHash() || 1;
  currentPage = initialPage;
  
  // Détecter les changements de langue
  if (languageButton) {
    languageButton.addEventListener('click', function() {
      // Sauvegarder la page actuelle avant le changement de langue
      const savedPage = currentPage;
      
      // Réinitialiser après un court délai pour s'assurer que la page est chargée
      setTimeout(() => {
        loadArticlesContent(savedPage); // Passer la page sauvegardée
      }, 500);
    });
  }
  
  // Observer les changements d'attribut lang sur html
  const htmlElement = document.documentElement;
  const observer = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
      if (mutation.attributeName === 'lang') {
        console.log('Langue changée à:', htmlElement.lang);
        
        // Sauvegarder la page actuelle avant le changement de langue
        const savedPage = currentPage;
        loadArticlesContent(savedPage); // Passer la page sauvegardée
      }
    });
  });
  
  observer.observe(htmlElement, { attributes: true });
  
  // Fonction pour charger le contenu des articles
  function loadArticlesContent(pageToShow = 1) {
    const currentLang = document.documentElement.lang || 'fr';
    console.log('Chargement du contenu pour la langue:', currentLang);
    
    fetch(`/translations/${currentLang}.json`)
      .then(response => response.json())
      .then(data => {
        console.log('Fichier JSON chargé avec succès pour', currentLang);
        
        // Récupérer le contenu des articles depuis la section "news" du JSON
        if (data && data.news) {
          articlesContent = data.news;
          console.log('Articles chargés:', Object.keys(articlesContent));
          
          // Créer les attributs data-article-id sur les cartes pour faciliter la correspondance
          matchCardsToJsonContent();
          
          // Initialiser la pagination à la page spécifiée (ou sauvegardée)
          currentPage = pageToShow; // Mettre à jour la variable de suivi
          showArticlesForPage(currentPage);
          
          // Mettre à jour l'UI pour montrer la page active
          updatePaginationUI(currentPage);
          
          // Réappliquer le filtre si une recherche ou une année est en cours
          if ((searchInput && searchInput.value.trim() !== '') ||
              (yearSelect && yearSelect.value !== 'all')) {
            filterArticles();
          }
        } else {
          console.error('Structure JSON incorrecte: section "news" non trouvée');
        }
      })
      .catch(error => {
        console.error('Erreur lors du chargement du JSON:', error);
        
        // Initialiser quand même la page en cas d'erreur
        showArticlesForPage(currentPage);
        updatePaginationUI(currentPage);
      });
  }
  
  // Fonction pour faire correspondre les cartes HTML aux données JSON
  function matchCardsToJsonContent() {
    articleCards.forEach((card, index) => {
      const title = card.querySelector('.blog-card-title').textContent;
      
      // Chercher l'article correspondant dans le JSON par titre
      for (const articleKey in articlesContent) {
        const article = articlesContent[articleKey];
        if (article && article.title && article.title === title) {
          // Ajouter un attribut data pour identifier facilement cette carte
          card.setAttribute('data-article-id', articleKey);
          console.log(`Correspondance trouvée: "${title}" = ${articleKey}`);
          break;
        }
      }
      
      // Si aucune correspondance n'est trouvée, utiliser l'index comme fallback
      if (!card.getAttribute('data-article-id')) {
        card.setAttribute('data-article-id', `article${index + 1}`);
        console.log(`Pas de correspondance exacte pour "${title}", utilisé article${index + 1}`);
      }
    });
  }
  
  // Fonction de recherche
  if (searchInput) {
    searchInput.addEventListener('input', filterArticles);
  }
  
  // Fonction de filtre par catégorie
  if (categorySelect) {
    categorySelect.addEventListener('change', filterArticles);
  }

  // Fonction de filtre par année
  if (yearSelect) {
    yearSelect.addEventListener('change', function() {
      setYearInUrl(yearSelect.value);
      filterArticles();
    });
  }
  
  // Pagination fonctionnelle
  const navButtons = document.querySelectorAll('.pagination-btn[data-nav]');
  const articlesPerPage = 6; // Nombre d'articles par page

  function getTotalPages() {
    return Math.max(1, Math.ceil(articleCards.length / articlesPerPage));
  }

  if (paginationContainer) {
    paginationContainer.addEventListener('click', function(event) {
      const button = event.target.closest('.pagination-btn');
      if (!button) {
        return;
      }

      const totalPages = getTotalPages();
      let pageNumber = currentPage;

      if (button.dataset.page) {
        pageNumber = parseInt(button.dataset.page, 10);
      } else if (button.dataset.nav === 'prev') {
        pageNumber = Math.max(1, currentPage - 1);
      } else if (button.dataset.nav === 'next') {
        pageNumber = Math.min(totalPages, currentPage + 1);
      }

      currentPage = pageNumber;
      showArticlesForPage(currentPage);
      updatePaginationUI(currentPage);
      setPageHash(currentPage);
      scrollToPageAnchor();
    });
  }

  window.addEventListener('hashchange', () => {
    const hashPage = getPageFromHash();
    if (hashPage) {
      currentPage = hashPage;
      showArticlesForPage(currentPage);
      updatePaginationUI(currentPage);
      scrollToPageAnchor();
    }
  });

  // Mappage des valeurs du select vers les textes réels des catégories
  const categoryMap = {
    'all': '', 
    'technology': ['Technologie', 'Technology'],
    'regulation': ['Réglementation', 'Regulation'],
    'csr': ['RSE & Impact', 'CSR & Impact'],
    'foresight': ['Prospective', 'Foresight'],
    'pedagogy': ['Pédagogie', 'Pedagogy']
  };

  // Nouvelle fonction pour mettre à jour l'UI de pagination
  function updatePaginationUI(activePage) {
    const totalPages = getTotalPages();

    if (paginationContainer) {
      paginationContainer.style.display = totalPages > 1 ? 'flex' : 'none';
      paginationContainer.querySelectorAll('.pagination-btn[data-page]').forEach(
        (button) => button.remove()
      );

      const nextButton = paginationContainer.querySelector('.pagination-btn[data-nav="next"]');
      for (let page = 1; page <= totalPages; page += 1) {
        const button = document.createElement('button');
        button.className = 'pagination-btn';
        button.dataset.page = page;
        button.textContent = page;
        if (page === activePage) {
          button.classList.add('active');
        }
        paginationContainer.insertBefore(button, nextButton);
      }
    }

    if (navButtons.length > 0) {
      navButtons.forEach(btn => {
        const isPrev = btn.dataset.nav === 'prev';
        const isNext = btn.dataset.nav === 'next';
        const shouldDisable = (isPrev && activePage <= 1) ||
          (isNext && activePage >= totalPages);

        btn.disabled = shouldDisable;
        btn.setAttribute('aria-disabled', shouldDisable ? 'true' : 'false');
      });
    }
  }

  // Fonction qui combine recherche et filtre
  function filterArticles() {
    const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
    const selectedCategory = categorySelect ? categorySelect.value : 'all';
    const selectedYear = yearSelect ? yearSelect.value : 'all';
    const currentLang = document.documentElement.lang || 'fr';
    const categoryTexts = categoryMap[selectedCategory] || [''];
    const isSearching = searchTerm !== '' || selectedCategory !== 'all' || selectedYear !== 'all';
    
    console.log(`Recherche du terme "${searchTerm}" dans la langue "${currentLang}"`);
    
    if (isSearching) {
      // Variables pour suivre les résultats
      let hasVisibleArticles = false;
      let matchedArticles = {};
      
      // ÉTAPE 1: Effectuer la recherche dans le contenu JSON complet
      if (searchTerm !== '') {
        // Pour chaque article dans le JSON
        for (const articleKey in articlesContent) {
          const article = articlesContent[articleKey];
          
          // Si l'article a un contenu complet
          if (article && article.fullContent) {
            // Vérifier si le terme est dans le titre, le résumé ou le contenu complet
            const titleMatch = article.title && article.title.toLowerCase().includes(searchTerm);
            const summaryMatch = article.summary && article.summary.toLowerCase().includes(searchTerm);
            const contentMatch = article.fullContent && article.fullContent.toLowerCase().includes(searchTerm);
            
            if (titleMatch || summaryMatch || contentMatch) {
              // Stocker l'article correspondant avec son index pour l'étape 2
              matchedArticles[articleKey] = true;
              console.log(`Correspondance trouvée dans l'article: ${article.title}`);
            }
          }
        }
      }
      
      // ÉTAPE 2: Appliquer les résultats et le filtre de catégorie aux cartes visibles
      articleCards.forEach((card) => {
        // Extraire les données de l'article
        const title = card.querySelector('.blog-card-title').textContent;
        const categoryElement = card.querySelector('.blog-card-category');
        const category = categoryElement ? categoryElement.textContent : '';
        
        // Déterminer l'identifiant de l'article depuis l'attribut data
        const articleId = card.getAttribute('data-article-id');
        
        // Un article correspond à la recherche si:
        // - pas de terme de recherche, OU
        // - terme trouvé dans les données JSON (étape 1)
        let matchesSearch = !searchTerm || matchedArticles[articleId];
        
        // Un article correspond à la catégorie si:
        // - toutes catégories sélectionnées, OU
        // - la catégorie correspond à l'une des traductions possibles
        const matchesCategory = selectedCategory === 'all' || categoryTexts.includes(category);

        // Un article correspond à l'année si toutes les années sont sélectionnées
        // ou si l'année de sa date est celle choisie
        const matchesYear = selectedYear === 'all' || getCardYear(card) === selectedYear;
        
        // Afficher ou masquer l'article
        if (matchesSearch && matchesCategory && matchesYear) {
          card.hidden = false;
          hasVisibleArticles = true;
          console.log(`Article "${title}" affiché`);
        } else {
          card.hidden = true;
          console.log(`Article "${title}" masqué`);
        }
      });
      
      // Masquer la pagination en mode recherche
      if (paginationContainer) {
        paginationContainer.style.display = 'none';
      }
      
      // Vérifier s'il y a des résultats
      if (!hasVisibleArticles) {
        showNoResultsMessage();
      } else {
        removeNoResultsMessage();
      }
    } else {
      // Mode normal: revenir à la pagination
      if (paginationContainer) {
        paginationContainer.style.display = 'flex';
      }
      
      // Afficher les articles de la page actuelle (pas forcément la première)
      showArticlesForPage(currentPage);
      
      // Mettre à jour l'UI pour montrer la page active
      updatePaginationUI(currentPage);
    }
  }
  
  // Fonction pour afficher les articles de la page sélectionnée
  function showArticlesForPage(pageNumber) {
    const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
    const selectedCategory = categorySelect ? categorySelect.value : 'all';
    const selectedYear = yearSelect ? yearSelect.value : 'all';
    const isSearching = searchTerm !== '' || selectedCategory !== 'all' || selectedYear !== 'all';
    
    if (isSearching) {
      // En mode recherche, ne pas paginer
      return;
    }

    const totalPages = getTotalPages();
    const safePageNumber = Math.min(Math.max(pageNumber, 1), totalPages);
    if (safePageNumber !== pageNumber) {
      currentPage = safePageNumber;
      updatePaginationUI(currentPage);
      setPageHash(currentPage);
    }
    
    // Calculer les indices de début et de fin
    const startIndex = (safePageNumber - 1) * articlesPerPage;
    const endIndex = startIndex + articlesPerPage;
    
    let hasVisibleArticles = false;
    
    // Parcourir tous les articles
    articleCards.forEach((card, index) => {
      // Vérifier si l'article est dans la plage de la page actuelle
      if (index >= startIndex && index < endIndex) {
        card.hidden = false;
        hasVisibleArticles = true;
      } else {
        card.hidden = true;
      }
    });
    
    // Vérifier s'il y a des résultats
    if (!hasVisibleArticles) {
      showNoResultsMessage();
    } else {
      removeNoResultsMessage();
    }

    refreshVisibleCardsAnimations();
  }

  function refreshVisibleCardsAnimations() {
    const visibleCards = Array.from(articleCards).filter(
      (card) => !card.hidden
    );

    if (visibleCards.length === 0) {
      return;
    }

    visibleCards.forEach((card) => {
      card.classList.remove('aos-animate');
    });

    requestAnimationFrame(() => {
      if (typeof AOS !== 'undefined') {
        if (typeof AOS.refreshHard === 'function') {
          AOS.refreshHard();
        } else if (typeof AOS.refresh === 'function') {
          AOS.refresh();
        }
      }

      requestAnimationFrame(() => {
        visibleCards.forEach((card) => {
          card.classList.add('aos-animate');
        });
      });
    });
  }
  
  // Affiche le message "Aucun résultat"
  function showNoResultsMessage() {
    removeNoResultsMessage();
    
    const noResultsMsg = document.createElement('p');
    noResultsMsg.className = 'no-results-message';
    noResultsMsg.setAttribute('data-i18n', 'blog.noResults');
    
    const currentLang = document.documentElement.lang || 'fr';
    noResultsMsg.textContent = currentLang === 'en' 
      ? 'No articles match your search' 
      : 'Aucun article ne correspond à votre recherche';
    
    articlesGrid.appendChild(noResultsMsg);
  }
  
  // Supprime le message "Aucun résultat"
  function removeNoResultsMessage() {
    const noResultsMsg = document.querySelector('.no-results-message');
    if (noResultsMsg) {
      noResultsMsg.remove();
    }
  }

  showArticlesForPage(currentPage);
  updatePaginationUI(currentPage);
  loadArticlesContent(currentPage);

  // Arrivée avec une année dans l'adresse : appliquer le filtre tout de suite
  if (yearSelect && yearSelect.value !== 'all') {
    filterArticles();
  }
});
