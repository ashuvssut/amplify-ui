import * as React from 'react';
import { fetchAuthSession } from 'aws-amplify/auth';
import type { FaceLivenessDetectorProps as FaceLivenessDetectorPropsFromUi } from './service';
import FaceLivenessDetectorCore from './FaceLivenessDetectorCore';
import type { FaceLivenessDetectorRef } from './FaceLivenessDetectorCore';
import type { LivenessDisplayText } from './displayText';
import type { FaceLivenessDetectorComponents } from './shared/DefaultStartScreenComponents';

export interface FaceLivenessDetectorProps
  extends FaceLivenessDetectorPropsFromUi {
  components?: FaceLivenessDetectorComponents;
  displayText?: LivenessDisplayText;
}

const credentialProvider = async () => {
  const { credentials } = await fetchAuthSession();
  if (!credentials) {
    throw new Error('No credentials provided');
  }
  return credentials;
};

const FaceLivenessDetector = React.forwardRef<
  FaceLivenessDetectorRef,
  FaceLivenessDetectorProps
>((props, ref): React.JSX.Element => {
  const { config, ...rest } = props;
  return (
    <FaceLivenessDetectorCore
      ref={ref}
      {...rest}
      config={{ credentialProvider, ...config }}
    />
  );
});

FaceLivenessDetector.displayName = 'FaceLivenessDetector';

export default FaceLivenessDetector;
