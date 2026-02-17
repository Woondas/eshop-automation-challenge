import { resolve } from 'node:path';
import { test } from '../src/fixtures/test.fixture';

const yamlPath = resolve(__dirname, '../src/data/women-tops.yaml');

test('products - all items in listing are visible', async ({ productsPage }) => {
  await test.step('01. Products: Open listing', async () => {
    await productsPage.expectProductsFromYaml(yamlPath);
  });
});
