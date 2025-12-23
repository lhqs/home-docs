import fs from 'node:fs/promises';
import path from 'node:path';

function usage() {
  return [
    '用法:',
    '  node scripts/import-markdown.mjs --src <源目录> [--dest docs] [--clean] [--slug-base /xxx]',
    '',
    '示例:',
    '  pnpm import:md -- --src "/path/to/markdown-folder" --dest docs/xxx --slug-base /xxx --clean',
  ].join('\n');
}

function parseArgs(argv) {
  const args = {
    src: null,
    dest: 'docs',
    clean: false,
    slugBase: '',
    categoryLabel: '',
  };

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--src') args.src = argv[++i];
    else if (token === '--dest') args.dest = argv[++i];
    else if (token === '--clean') args.clean = true;
    else if (token === '--slug-base') args.slugBase = argv[++i] ?? '';
    else if (token === '--category-label') args.categoryLabel = argv[++i] ?? '';
    else if (token === '-h' || token === '--help') args.help = true;
    else throw new Error(`未知参数: ${token}\n\n${usage()}`);
  }

  return args;
}

async function walkAllFiles(rootDir) {
  const results = [];

  async function walk(currentDir) {
    const entries = await fs.readdir(currentDir, {withFileTypes: true});
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
        continue;
      }

      if (!entry.isFile()) continue;
      results.push(fullPath);
    }
  }

  await walk(rootDir);
  return results.sort((a, b) => a.localeCompare(b, 'zh-Hans'));
}

async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, {recursive: true});
}

async function cleanDir(dirPath) {
  await ensureDir(dirPath);
  const entries = await fs.readdir(dirPath, {withFileTypes: true});
  await Promise.all(
    entries.map(async (entry) => {
      await fs.rm(path.join(dirPath, entry.name), {recursive: true, force: true});
    }),
  );
}

function extractPositionAndLabel(basenameNoExt) {
  const match = basenameNoExt.match(/^(\d{1,3})[-_ ]+(.*)$/);
  if (!match) return {position: 999, label: basenameNoExt};
  return {position: Number(match[1]), label: match[2].trim() || basenameNoExt};
}

function buildFrontMatter({position, label, slug}) {
  const lines = [
    '---',
    `sidebar_position: ${position}`,
    `sidebar_label: ${JSON.stringify(label)}`,
    `slug: ${JSON.stringify(slug)}`,
    '---',
    '',
  ];
  return lines.join('\n');
}

function normalizeSlugBase(slugBase) {
  if (!slugBase) return '';
  const base = `/${String(slugBase).replace(/^\/+/, '').replace(/\/+$/, '')}`;
  return base === '/' ? '' : base;
}

function joinSlug(slugBase, slug) {
  const base = normalizeSlugBase(slugBase);
  if (!base) return slug;
  if (slug === '/') return `${base}/`;
  return `${base}${slug}`;
}

function inferSlug({position, label, relPath}) {
  const byRelPath = {
    // 可按需添加更多覆盖规则（建议用相对路径做 key，避免重名）
    '00-目录导航.md': '/',
  };

  const byLabel = {
    '目录导航': '/',
    '常见问题FAQ': '/faq',
    '清单工具包': '/toolkit',
    '短视频脚本模板库': '/scripts',
    '实战案例库': '/cases',
    '变现路径完全解析': '/monetization',
    '抖音内容创作策略': '/content-strategy',
  };

  if (byRelPath[relPath]) return byRelPath[relPath];
  if (byLabel[label]) return byLabel[label];

  const positionStr = Number.isFinite(position)
    ? String(position).padStart(2, '0')
    : '99';
  return `/${positionStr}`;
}

function rewriteRelativeDocLinks(markdown) {
  // 将相对链接里的 `.md/.mdx` 后缀去掉，方便 Docusaurus 解析为内部文档链接
  // 仅处理形如: [x](./a/b.md) / [x](../a.md#hash)
  return markdown.replace(
    /\]\(((?:\.{1,2}\/)[^)#?\s]+)\.(mdx?)((?:#[^)]+)?)\)/gi,
    (_m, p1, _ext, p3) => `](${p1}${p3})`,
  );
}

function escapeLessThanForMdx(markdown) {
  // MDX 里 `<1` 会被当成 JSX tag 的开始而报错；这里把“数字比较语义”的 `<` 转成 `&lt;`
  // - 跳过 fenced code blocks（```/~~~）
  // - 跳过 inline code（`...`）
  const lines = markdown.split(/\r?\n/);
  let inFence = false;
  let fenceMarker = null;

  const out = lines.map((line) => {
    const fence = line.match(/^\s*(```|~~~)/);
    if (fence) {
      const marker = fence[1];
      if (!inFence) {
        inFence = true;
        fenceMarker = marker;
      } else if (marker === fenceMarker) {
        inFence = false;
        fenceMarker = null;
      }
      return line;
    }

    if (inFence) return line;

    const parts = line.split('`');
    for (let i = 0; i < parts.length; i += 2) {
      parts[i] = parts[i].replace(/<(?=\d)/g, '&lt;');
    }
    return parts.join('`');
  });

  return out.join('\n');
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    process.stdout.write(`${usage()}\n`);
    process.exit(0);
  }

  if (!args.src) throw new Error(`缺少 --src\n\n${usage()}`);

  const srcDir = path.resolve(args.src);
  const destDir = path.resolve(args.dest);
  const slugBase = args.slugBase || '';
  const categoryLabel = args.categoryLabel || '';

  const stat = await fs.stat(srcDir).catch(() => null);
  if (!stat || !stat.isDirectory()) throw new Error(`源目录不存在或不可读: ${srcDir}`);

  if (args.clean) await cleanDir(destDir);
  else await ensureDir(destDir);

  const allFiles = await walkAllFiles(srcDir);
  if (allFiles.length === 0) {
    process.stdout.write(`未找到 Markdown 文件: ${srcDir}\n`);
    return;
  }

  const assetExts = new Set([
    '.png',
    '.jpg',
    '.jpeg',
    '.gif',
    '.webp',
    '.svg',
    '.pdf',
  ]);

  const manifest = {
    importedAt: new Date().toISOString(),
    source: srcDir,
    destination: destDir,
    docsCount: 0,
    assetsCount: 0,
    items: [],
  };

  for (const absPath of allFiles) {
    const relPath = path.relative(srcDir, absPath);
    const ext = path.extname(relPath);
    const isMarkdown = /\.(md|mdx)$/i.test(ext);

    if (!isMarkdown) {
      if (!assetExts.has(ext.toLowerCase())) continue;

      const destRel = relPath;
      const destPath = path.join(destDir, destRel);
      await ensureDir(path.dirname(destPath));
      await fs.copyFile(absPath, destPath);

      manifest.items.push({type: 'asset', from: relPath, to: destRel});
      manifest.assetsCount += 1;
      continue;
    }

    const basenameNoExt = path.basename(relPath, ext);
    const relDir = path.dirname(relPath);

    const {position, label} = extractPositionAndLabel(basenameNoExt);
    const slug = joinSlug(slugBase, inferSlug({position, label, relPath}));

    const destRel =
      relPath === '00-目录导航.md' || basenameNoExt.startsWith('00-')
        ? `intro${ext}`
        : path.join(relDir, path.basename(relPath));

    const destPath = path.join(destDir, destRel);
    await ensureDir(path.dirname(destPath));

    const raw = await fs.readFile(absPath, 'utf8');
    const content = raw.replace(/^\uFEFF/, '');
    const hasFrontMatter = /^---\s*\n/.test(content);

    const normalized = escapeLessThanForMdx(rewriteRelativeDocLinks(content));
    const finalContent = hasFrontMatter
      ? normalized
      : `${buildFrontMatter({position, label, slug})}${normalized.trimStart()}`;

    await fs.writeFile(destPath, finalContent, 'utf8');

    manifest.items.push({
      type: 'doc',
      from: relPath,
      to: destRel,
      sidebar_position: position,
      sidebar_label: label,
      slug,
    });
    manifest.docsCount += 1;
  }

  await fs.writeFile(
    path.join(destDir, '.import-manifest.json'),
    `${JSON.stringify(manifest, null, 2)}\n`,
    'utf8',
  );

  if (categoryLabel) {
    const docsRoot = path.resolve(process.cwd(), 'docs');
    const isUnderDocs = destDir === docsRoot || destDir.startsWith(`${docsRoot}${path.sep}`);
    if (!isUnderDocs) {
      process.stderr.write(
        `跳过写入 _category_.json：--dest 不在 ${docsRoot} 下（当前: ${destDir}）\n`,
      );
    } else {
      const categoryId = path.relative(docsRoot, destDir).split(path.sep).join('/');
      const categoryJson = {
        label: categoryLabel,
        position: 1,
        link: {
          type: 'doc',
          id: `${categoryId}/intro`,
        },
      };
      await fs.writeFile(
        path.join(destDir, '_category_.json'),
        `${JSON.stringify(categoryJson, null, 2)}\n`,
        'utf8',
      );
    }
  }

  process.stdout.write(
    `已导入 ${manifest.docsCount} 篇文档、${manifest.assetsCount} 个资源 → ${path.relative(process.cwd(), destDir)}\n`,
  );
}

main().catch((err) => {
  process.stderr.write(`${err?.stack || err}\n`);
  process.exit(1);
});
