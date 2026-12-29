/*
 * Ce que l'agent produit : des tâches et des fichiers. Rien n'est écrit par le
 * serveur ; la personne les garde depuis sa réponse.
 */
const MAX_TASKS = 20;
const MAX_FILE_CHARS = 20000;

// Repères de source en exposant : [S1][S7] devient ¹,⁷.
const superscript = (value) => String(value || '').replace(/((?<![-*\n \t])[ \t]+)?((?:\[S\d{1,3}\])+)/g,
  (match, space, marks) => marks.match(/\d+/g).map((number) => [...number].map((digit) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[digit]).join('')).join(','));
const text = (value, max) => superscript(value).replace(/\s+/g, ' ').trim().slice(0, max);

// Un simple nom, en texte : jamais de chemin ni de page exécutable.
export function safeFileName(value) {
  const base = String(value || '').split(/[\\/]/).pop().replace(/[^\p{L}\p{N} ._-]/gu, '').trim().replace(/^\.+/, '');
  const [, name, extension] = base.match(/^(.*?)(?:\.(md|txt|csv))?$/i);
  return `${name.slice(0, 80) || 'document'}.${(extension || 'md').toLowerCase()}`;
}

export function createProduceTools({ projectId }) {
  const file = {
    name: 'create_file',
    description: 'Prépare un fichier texte (.md, .txt ou .csv) que la personne pourra télécharger ou garder dans son projet. Seulement si elle demande un fichier ou un document.',
    parameters: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Nom du fichier, avec son extension' },
        content: { type: 'string', description: 'Contenu complet du fichier' }
      },
      required: ['name', 'content']
    },
    produces: 'files',
    maxCalls: 3,
    run({ name, content }) {
      const body = superscript(content).trim().slice(0, MAX_FILE_CHARS);
      return body ? [{ name: safeFileName(name), content: body }] : [];
    }
  };
  const tasks = {
    name: 'create_tasks',
    description: 'Prépare les tâches du projet, que la personne ajoutera d’un clic. Seulement si elle demande des tâches ou une liste à suivre.',
    parameters: {
      type: 'object',
      properties: {
        tasks: {
          type: 'array',
          items: {
            type: 'object',
            properties: { title: { type: 'string', description: 'Action courte' }, detail: { type: 'string', description: 'Échéance ou précision' } },
            required: ['title']
          }
        }
      },
      required: ['tasks']
    },
    produces: 'tasks',
    maxCalls: 1,
    run({ tasks: list }) {
      return (Array.isArray(list) ? list : [])
        .map((task) => ({ title: text(task?.title, 200), detail: text(task?.detail, 500) }))
        .filter((task) => task.title)
        .slice(0, MAX_TASKS);
    }
  };
  return projectId ? [tasks, file] : [file];
}
