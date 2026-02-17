import { resolve } from 'node:path';
import { test } from '../src/fixtures/test.fixture';

const yamlPath = resolve(__dirname, '../src/data/women-tops.yaml');

test('items in cart', async ({ productsPage }, testInfo) => {
  const selectedProductNames = await test.step('01. Data: Pick random products', async () => {
    const names = productsPage.pickRandomProductsFromYaml(yamlPath);
    await testInfo.attach('random-selection.json', {
      body: JSON.stringify({ count: names.length, names }, null, 2),
      contentType: 'application/json'
    });
    return names;
  });

  const selectedProducts = await test.step(
    `02. Products: Add to cart (${selectedProductNames.length} product(s))`,
    async () => {
      const result = [];

      for (const name of selectedProductNames) {
        result.push(
          await test.step(`Add: ${name}`, async () => {
            return await productsPage.addProductToCart(name);
          })
        );
      }

      await testInfo.attach('added-products.json', {
        body: JSON.stringify(result, null, 2),
        contentType: 'application/json'
      });

      return result;
    }
  );

  const cartPage = await test.step('03. Cart: Open page', async () => {
    return await productsPage.gotoCart({ waitForImagesOf: selectedProducts });
  });

  await test.step(`04. Cart: Assert products (${selectedProducts.length})`, async () => {
    for (const product of selectedProducts) {
      await test.step(`Has: ${product.name} (${product.price})`, async () => {
        await cartPage.table.expectProduct(product);
      });
    }
  });
});
