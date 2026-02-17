import { resolve } from 'node:path';
import { test, expect } from '../src/fixtures/test.fixture';
import { readRequiredYamlValue } from '../src/utils/yaml';

test('login - incorrect email and password shows error', async ({ loginPage }) => {
  const yamlPath = resolve(__dirname, '../src/data/invalid-login.yaml');
  const email = readRequiredYamlValue(yamlPath, 'email');
  const password = readRequiredYamlValue(yamlPath, 'password');

  await test.step('01. Login page: form visible', async () => {
    await loginPage.expectVisible();
  });

  const loginResponse = await test.step('02. Submit invalid credentials (wait for /login)', async () => {
    return await loginPage.submitLoginAndWaitForResponse(email, password);
  });

  await test.step('03. Assert /login response status is 200', async () => {
    expect(loginResponse.status(), 'Login POST /login should return 200.').toBe(200);
  });

  await test.step('04. Assert error message', async () => {
    await loginPage.expectInvalidCredentialsError();
  });

  await test.step('05. Assert we stayed on login', async () => {
    await loginPage.expectOnLoginPage();
  });
});
