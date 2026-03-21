# React Liveness Custom Build

This file documents custom changes made on top of `@aws-amplify/ui-react-liveness` in this repo and how to package/install this build in another project.

## Branch / Build Source

- Branch: `react/expose-liveness-service`

## Custom Changes Included

1. Added `id` and `data-error-code` to camera permission Retry button.
   - `data-error-code` reflects current liveness error (example: `CAMERA_FRAMERATE_ERROR`).
2. Similarly, also added `id` and `data-error-code` to Cancel button (`aria-label="Cancel Liveness check"`).
3. Exposed `getService()` via ref on `FaceLivenessDetector`/`FaceLivenessDetectorCore` using `forwardRef` + `useImperativeHandle`.
   - Exported `FaceLivenessDetectorRef` type for app-side typed refs.
4. Added stable class names on key Flex wrappers/elements. Helps reliably style liveness UI from host app SCSS.

## Build The Package

From this monorepo root:

```bash
yarn react-liveness build
```

Create tarball from package folder:

```bash
cd packages/react-liveness
VERSION=$(node -p "require('./package.json').version")
yarn pack --filename aws-amplify-ui-react-liveness-custom-v${VERSION}.tgz
```

Tarball output:

- `packages/react-liveness/aws-amplify-ui-react-liveness-custom-v3.6.3.tgz` (example)

## Install This Build In Another Project (via `/patches` folder)

Assume your app repo is at `/path/to/your-app`.

1. Copy tarball into your app's `patches/` folder:

```bash
mkdir -p /path/to/your-app/patches
cp /Users/ashu/Desktop/amplify-ui/packages/react-liveness/aws-amplify-ui-react-liveness-custom-v3.6.3.tgz /path/to/your-app/patches/
```

1. Install from local tarball path (run inside your app repo):

```bash
cd /path/to/your-app
yarn add ./patches/aws-amplify-ui-react-liveness-custom-v3.6.3.tgz
```

Alternative with npm:

```bash
npm install ./patches/aws-amplify-ui-react-liveness-custom-v3.6.3.tgz
```

## Pin In `package.json` (recommended)

Keep dependency pointed to your local tarball so reinstall is stable:

```json
{
  "dependencies": {
    "@aws-amplify/ui-react-liveness": "file:./patches/aws-amplify-ui-react-liveness-custom-v3.6.3.tgz"
  }
}
```

## Verify App Is Using Custom Build

Inside your app repo:

```bash
yarn why @aws-amplify/ui-react-liveness
```

You should see it resolved from your local `file:`/tarball path.

## Rebuild / Update Workflow

When custom code changes again:

1. Rebuild and repack in this monorepo.
2. Replace tarball in app `patches/` folder.
3. Re-run `yarn install` (or `yarn add ./patches/...tgz`) in app.

## Notes

- This is a local custom distribution workflow (not a published npm tag).
- Commit hashes above are the source of truth for what changed.
