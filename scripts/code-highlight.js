/* Blocs de code de l'assistant : coloration en une passe et protection contre les nettoyages de texte. */
(function (root) {
  const STRING = '"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'';
  const NUMBER = '\\b(?:0x[\\da-fA-F]+|\\d[\\d_]*(?:\\.\\d+)?(?:e[+-]?\\d+)?)\\b';
  const CALL = '[A-Za-z_$][\\w$]*(?=\\s*\\()';
  const words = (list) => `\\b(?:${list.trim().split(/\s+/).join('|')})\\b`;

  // L'ordre compte : la première règle qui correspond gagne.
  const grammars = {
    script: [
      ['comment', '\\/\\/.*|\\/\\*[\\s\\S]*?\\*\\/'],
      ['string', `${STRING}|\`(?:\\\\[\\s\\S]|[^\`\\\\])*\``],
      ['keyword', words(`abstract as async await break case catch class const continue debugger declare default delete do
        else enum export extends final finally fn for from func function go if implements import in instanceof interface
        let match mut namespace new of package private protected public readonly return static struct super switch this
        throw throws try type typeof use var void while yield`)],
      ['literal', `${words('true false null undefined nil None NaN')}|${NUMBER}`],
      ['function', CALL],
      ['attr', '\\$\\w+'],
      ['tag', '\\b[A-Z]\\w*\\b']
    ],
    python: [
      ['comment', '#.*'],
      ['string', `[rbfuRBFU]{0,2}(?:"""[\\s\\S]*?"""|'''[\\s\\S]*?'''|${STRING})`],
      ['attr', '^[ \\t]*@[\\w.]+'],
      ['keyword', words(`and as assert async await break class continue def del elif else except finally for from global
        if import in is lambda nonlocal not or pass raise return try while with yield`)],
      ['literal', `${words('True False None self')}|${NUMBER}`],
      ['function', CALL]
    ],
    shell: [
      ['comment', '(?<=^|\\s)#.*'],
      ['string', '"(?:\\\\[\\s\\S]|[^"\\\\])*"|\'[^\']*\''],
      ['attr', '\\$\\{[^}\\n]+\\}|\\$\\w+|^\\w+(?==)'],
      ['keyword', words('if then else elif fi for while do done case esac in function return export local sudo')],
      ['function', '(?<=^[ \\t]*|[|&;][ \\t]*)[\\w./-]+'],
      ['literal', '(?<=\\s)--?[A-Za-z][\\w-]*']
    ],
    json: [
      ['comment', '\\/\\/.*|\\/\\*[\\s\\S]*?\\*\\/'],
      ['attr', '"(?:\\\\.|[^"\\\\\\n])*"(?=\\s*:)'],
      ['string', STRING],
      ['literal', `${words('true false null')}|-?${NUMBER}`]
    ],
    css: [
      ['comment', '\\/\\*[\\s\\S]*?\\*\\/'],
      ['string', STRING],
      ['keyword', '@[\\w-]+|!important'],
      ['tag', '[.#&:*\\[A-Za-z][^{};@/\\n]*(?=\\{)'],
      ['attr', '[\\w-]+(?=\\s*:)'],
      ['literal', '#[\\da-fA-F]{3,8}\\b|-?\\b\\d[\\d.]*(?:[a-z]+|%)?'],
      ['function', '[\\w-]+(?=\\()']
    ],
    markup: [
      ['comment', '<!--[\\s\\S]*?-->'],
      ['tag', '<[/!?]?[\\w:-]+|[/?]?>'],
      ['string', '(?<==)(?:"[^"]*"|\'[^\']*\')'],
      ['attr', '[\\w:@.-]+(?==)']
    ],
    sql: [
      ['comment', '--.*|\\/\\*[\\s\\S]*?\\*\\/'],
      ['string', "'(?:''|[^'])*'"],
      ['keyword', words(`add all alter and as asc between by case create cross default delete desc distinct drop else end
        exists foreign from full group having if in index inner insert into is join key left like limit not null offset on
        or order outer primary references right select set table then union unique update values view when where with`)],
      ['literal', NUMBER],
      ['function', CALL]
    ],
    config: [
      ['comment', '(?<=^|\\s)#.*'],
      ['tag', '^\\[.*\\]'],
      ['attr', '[\\w.-]+(?=\\s*(?:=|:(?:\\s|$)))'],
      ['string', STRING],
      ['literal', `${words('true false null yes no')}|${NUMBER}`]
    ],
    diff: [
      ['keyword', '^(?:@@|diff|index|---|\\+\\+\\+).*'],
      ['string', '^\\+.*'],
      ['tag', '^-.*']
    ]
  };

  const languages = {
    script: {
      js: 'JavaScript', javascript: 'JavaScript', mjs: 'JavaScript', jsx: 'JSX', ts: 'TypeScript', typescript: 'TypeScript',
      tsx: 'TSX', java: 'Java', kotlin: 'Kotlin', swift: 'Swift', c: 'C', cpp: 'C++', 'c++': 'C++', cs: 'C#', csharp: 'C#',
      go: 'Go', rust: 'Rust', php: 'PHP', dart: 'Dart'
    },
    python: { py: 'Python', python: 'Python' },
    shell: { sh: 'Shell', bash: 'Bash', zsh: 'Zsh', shell: 'Shell', console: 'Terminal' },
    json: { json: 'JSON', jsonc: 'JSON' },
    css: { css: 'CSS', scss: 'SCSS', less: 'Less' },
    markup: { html: 'HTML', xml: 'XML', svg: 'SVG', vue: 'Vue' },
    sql: { sql: 'SQL', sqlite: 'SQL' },
    config: { yaml: 'YAML', yml: 'YAML', toml: 'TOML', ini: 'INI', env: '.env' },
    diff: { diff: 'Diff', patch: 'Diff' }
  };
  const known = new Map(Object.entries(languages)
    .flatMap(([grammar, names]) => Object.entries(names).map(([id, label]) => [id, { grammar, label }])));

  const escape = (text) => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
  const compiled = {};

  function highlight(source, language) {
    const code = String(source || '').replace(/\n$/, '');
    const name = known.get(String(language || '').toLowerCase())?.grammar;
    if (!name) return escape(code);
    const rules = grammars[name];
    compiled[name] ||= new RegExp(rules.map(([, pattern]) => `(${pattern})`).join('|'), name === 'sql' ? 'gim' : 'gm');
    let output = '';
    let last = 0;
    for (const match of code.matchAll(compiled[name])) {
      if (!match[0]) continue;
      const type = rules[match.slice(1).findIndex((group) => group !== undefined)][0];
      output += `${escape(code.slice(last, match.index))}<span class="ai-token ai-token-${type}">${escape(match[0])}</span>`;
      last = match.index + match[0].length;
    }
    return output + escape(code.slice(last));
  }

  const label = (language) => known.get(String(language || '').toLowerCase())?.label || language || 'Code';

  // Applique une transformation au texte en laissant les blocs ``` intacts (seul le retrait du bloc lui-même est enlevé).
  function outside(text, transform) {
    const blocks = [];
    const masked = String(text || '').replace(/^([ \t]*)(```|~~~)[\s\S]*?(?:^[ \t]*\2[ \t]*$|$(?![\s\S]))/gm, (block, indent) => {
      blocks.push(block.split('\n').map((line) => (line.startsWith(indent) ? line.slice(indent.length) : line)).join('\n'));
      return `\uE000${blocks.length - 1}\uE000`;
    });
    return transform(masked).replace(/\uE000(\d+)\uE000/g, (_, index) => blocks[index]);
  }

  root.DBSCode = { highlight, label, outside };
})(typeof window === 'undefined' ? globalThis : window);
