# 🚀 Releasing Sentinel-Gateway

Follow these steps to publish the package to the npm registry.

## 1. Login to NPM
Ensure you are logged into your npm account in your terminal:
```bash
npm login
```

## 2. Versioning
If you’ve made changes, increment the version (e.g., from `1.0.0` to `1.0.1`):
```bash
npm version patch
```

## 3. Dry Run (Recommended)
Verify exactly what files will be uploaded without actually publishing:
```bash
npm pack
# This generates a sentinel-gateway-1.0.0.tgz. Inspect it to ensure dist/ is present.
```

## 4. Final Publish
Since `sentinel-gateway` is a public package, run:
```bash
npm publish
```
*Note: Because of the `prepublishOnly` script, `npm run build` will trigger automatically.*

---

## After Publishing
Others can now install your tool globally using:
```bash
npm install -g sentinel-gateway
```
And use it via:
```bash
sentinel dev
```
