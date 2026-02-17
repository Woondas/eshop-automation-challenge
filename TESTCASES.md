# Test Flow And Decisions

## Specs

- `tests/products.spec.ts`

  - Purpose: sanity check that a known set of products is visible on `/products`.
  - Data: product names live in `src/data/women-tops.yaml`.
- `tests/cart.spec.ts`

  - Purpose: add a random subset of products to cart and verify they appear in `/view_cart`.
  - Data: product names come from `src/data/women-tops.yaml`.
  - Captured state: for each added product we store `name`, `price`, `imagePath` to assert in cart.
- `tests/login-invalid.spec.ts`

  - Purpose: negative login flow, verify the "incorrect email/password" message.
  - Data: invalid credentials live in `src/data/invalid-login.yaml`.

## Approach

- POM structure

  - Pages: `ProductsPage`, `CartPage`, `LoginPage`
  - Components: `ProductGridComponent`, `ProductCardComponent`, `CartTableComponent`, `AddedToCartModalComponent`
  - Reason: keep tests short and move locator details into one place.
- Data in YAML

  - Reason: change test inputs without touching test code.
  - Note: `src/utils/yaml.ts` is a minimal helper-parser.
- Trace readability

  - Tests use `test.step()` to group actions (Products/Data/Cart).
  - Random selections and captured products are attached as JSON so traces explain what happened.

## Challenges And Decisions

- Menu navigation removed

  - Decision: start directly on `/products` and `/login`.
  - Reason: less brittle than clicking menus, faster, easier to debug.
  - Suggestion: keep menu navigation as a dedicated spec (e.g. `tests/menu.spec.ts`) that only validates menu links and destination pages.
- "Added to cart" modal isolated

  - Decision: modal handling lives in `AddedToCartModalComponent`.
  - Reason: the modal is a shared UI concern and should not clutter page logic.
- Cart image flakiness

  - Decision: before asserting cart rows, `ProductsPage.gotoCart()` can wait for expected image responses.
  - Reason: avoids asserting on DOM before images are actually fetched/rendered.
- Multi-environment support

  - Decision: `ENV` + `<ENV>_URL` is used to compute `baseURL`, cookie domain, and storage state path.
  - Reason: same tests can run against prod/staging/local without code changes.
