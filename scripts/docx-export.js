/* Export Word (.docx) de l'assistant ; les fonctions de texte viennent de ai-assistant.js. */
window.DBSDocx = ({ AI_MARKDOWN_AST_PHASE4_ENABLED, applyCitationNumberingForExport, escapeXml, formatExportMoment, getExportCredit, isMarkdownTableLine, normalizeDocumentExportSource, normalizeMarkdownTableBlock, normalizeMarkdownTableRows, parseInlineRuns, parseMarkdownTableCells, parseMarkdownToBlocks }) => {
  // Adresses des liens du document en cours, déclarées ensuite dans ses relations.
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
    <w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="12" w:space="8" w:color="4A4FD6"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="9638"/></w:tabs><w:spacing w:after="360"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="4A4FD6"/><w:sz w:val="28"/></w:rPr><w:t>Digital Blue Skye</w:t></w:r><w:r><w:rPr><w:color w:val="5D6487"/><w:sz w:val="17"/></w:rPr><w:tab/><w:t>${escapeXml(formatExportMoment())}</w:t></w:r></w:p>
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

  return { buildDocxBlob, buildDocxDocumentXml };
};
