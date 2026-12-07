import fs from 'node:fs/promises';

async function exportDocument(): Promise<void> {
  const port = process.env.PORT ?? '4000';
  const url = `http://localhost:${port}/docs-json`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Rasad API is not available at ${url}; start it with npm run start:dev`);
  }
  await fs.mkdir('docs', { recursive: true });
  await fs.writeFile('docs/openapi.json', JSON.stringify(await response.json(), null, 2));
  console.log('Exported docs/openapi.json from the live Rasad API');
}

void exportDocument().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
