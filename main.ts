import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

try {
  const source = join(process.env.MAKEFUN_BOT_DIR ?? '.', 'POSTS.json');
  const data = JSON.parse(readFileSync(source, 'utf8'));
  if (!data || typeof data !== 'object' || Array.isArray(data) ||
      !Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) {
    throw new Error('POSTS.json must be an object with 1 to 4 posts.');
  }
  const handles = data.posts.map((post, index) => {
    const match = typeof post === 'string' &&
      /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/[0-9]+$/.exec(post);
    if (!match || match[0] !== post) {
      throw new Error(`Post ${index + 1} must exactly match https://x.com/<handle>/status/<digits>, without whitespace.`);
    }
    return match[1].toLowerCase();
  });
  if (new Set(handles).size !== 1) throw new Error('All posts must be from the same handle.');
  const output = process.env.MAKEFUN_OUTPUT_DIR ?? './output';
  mkdirSync(output, { recursive: true });
  copyFileSync(source, join(output, 'POSTS.json'));
  console.log(`Copied ${data.posts.length} posts from @${handles[0]} to output POSTS.json.`);
} catch (error) {
  console.error(`Error: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
