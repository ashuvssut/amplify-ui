# React Liveness Custom Build

This file documents custom changes made on top of `@aws-amplify/ui-react-liveness` in this repo and how to package/install this build in another project.

## Branch / Build Source

- Branch: `react/expose-liveness-service`

## Custom Changes Included

1. Added `id` and `data-error-code` to camera permission Retry & Try again button.
   - `data-error-code` reflects current liveness error (example: `CAMERA_FRAMERATE_ERROR`).
2. Similarly, also added `id` and `data-error-code` to Cancel button (`aria-label="Cancel Liveness check"`).
3. Exposed `getService()` via ref on `FaceLivenessDetector`/`FaceLivenessDetectorCore` using `forwardRef` + `useImperativeHandle`.
   - Exported `FaceLivenessDetectorRef` & `LivenessContext` types.
4. Added stable class names on key Flex wrappers/elements. Helps reliably style liveness UI from host app SCSS.

## Build The Package

### One-command custom build + copy to Glambu patches folder

From monorepo root:

```bash
yarn build:react-liveness:custom
```

Optional configuration via `.env`:

```bash
cp .env.example .env
```

Set destination folder:

```bash
CUSTOM_LIVENESS_PATCHES_DIR=/Users/ashu/dev/Glambu/.yarn/patches
```

What it does:

1. Builds `@aws-amplify/ui-react-liveness`
2. Packs versioned tarball `aws-amplify-ui-react-liveness-custom-v<version>.tgz`
3. Copies tarball to:
   `/Users/ashu/dev/Glambu/.yarn/patches/`

If destination folder does not exist, the script will ask in terminal UI whether it should create it.

Destination resolution order:

1. `CUSTOM_LIVENESS_PATCHES_DIR` from shell environment
2. `CUSTOM_LIVENESS_PATCHES_DIR` from `.env`
3. Default: `/Users/ashu/dev/Glambu/.yarn/patches`

### Manual build + pack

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

## Using `getService()` In Your App

This custom build exposes a typed ref API on `FaceLivenessDetector`:

- `FaceLivenessDetectorRef`
- `getService(): LivenessInterpreter`

### Trigger Retry / Cancel Programmatically

The built-in buttons dispatch these machine events:

- Retry button dispatches `RETRY_CAMERA_CHECK`
- Cancel button dispatches `CANCEL`

Get current liveness error code at any time:

```tsx
const getLivenessErrorCode = () => {
  const service = fldRef.current?.getService();
  if (!service) return;

  const errorCode = service.getSnapshot().context.errorState;

  return errorCode;
};
```

You can trigger the same events from your app:

```tsx
import React from 'react';
import {
  FaceLivenessDetector,
  type FaceLivenessDetectorRef,
} from '@aws-amplify/ui-react-liveness';

export function MyLiveness() {
  const fldRef = React.useRef<FaceLivenessDetectorRef>(null);

  const getLivenessErrorCode = () => {
    const service = fldRef.current?.getService();
    if (!service) return;

    const errorCode = service.getSnapshot().context.errorState;

    return errorCode;
  };

  const triggerRetry = () => {
    const errorCode = getLivenessErrorCode();
    console.log('Current error code:', errorCode);
    fldRef.current?.getService().send({ type: 'RETRY_CAMERA_CHECK' });
  };

  const triggerCancel = () => {
    fldRef.current?.getService().send({ type: 'CANCEL' });
  };

  return (
    <>
      <FaceLivenessDetector ref={fldRef} /* your existing props */ />
      <button onClick={triggerRetry}>Retry (programmatic)</button>
      <button onClick={triggerCancel}>Cancel (programmatic)</button>
    </>
  );
}
```

### Observe State Transitions

You can subscribe to state updates:

```tsx
React.useEffect(() => {
  const service = fldRef.current?.getService();
  if (!service) return;

  const sub = service.subscribe((state) => {
    // e.g. state.value, state.context.errorState
    console.log(state.value, state.context.errorState);
  });

  return () => sub.unsubscribe();
}, []);
```

### Important Notes

- `RETRY_CAMERA_CHECK` is meaningful in permission-denied/camera-check failure flows.
- `CANCEL` is broadly usable across the liveness flow.
