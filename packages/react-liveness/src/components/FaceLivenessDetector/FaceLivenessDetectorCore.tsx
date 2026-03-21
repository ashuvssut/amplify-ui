import * as React from 'react';
import { useInterpret } from '@xstate/react';
import type { FaceLivenessDetectorCoreProps as FaceLivenessDetectorPropsFromUi } from './service';
import { livenessMachine } from './service';
import type { LivenessInterpreter } from './service';
import { View, Flex } from '@aws-amplify/ui-react';

import { FaceLivenessDetectorProvider } from './providers';
import { LivenessCheck } from './LivenessCheck';
import type { FaceLivenessDetectorComponents } from './shared/DefaultStartScreenComponents';
import type { LivenessDisplayText } from './displayText';
import { getDisplayText } from './utils/getDisplayText';
import { LivenessClassNames } from './types/classNames';

const DETECTOR_CLASS_NAME = 'liveness-detector';

export interface FaceLivenessDetectorCoreProps
  extends FaceLivenessDetectorPropsFromUi {
  components?: FaceLivenessDetectorComponents;
  displayText?: LivenessDisplayText;
}

export interface FaceLivenessDetectorRef {
  getService: () => LivenessInterpreter;
}

const FaceLivenessDetectorCore = React.forwardRef<
  FaceLivenessDetectorRef,
  FaceLivenessDetectorCoreProps
>((props, ref): React.JSX.Element => {
  const { components, config, displayText } = props;
  const currElementRef = React.useRef<HTMLDivElement>(null);
  const {
    hintDisplayText,
    cameraDisplayText,
    instructionDisplayText,
    streamDisplayText,
    errorDisplayText,
  } = getDisplayText(displayText);

  const service = useInterpret(livenessMachine, {
    devTools: process.env.NODE_ENV === 'development',
    context: {
      componentProps: {
        ...props,
        config: config ?? {},
      },
    },
  });

  React.useImperativeHandle(
    ref,
    () => ({
      getService: () => service,
    }),
    [service]
  );

  return (
    <View className={DETECTOR_CLASS_NAME} testId={DETECTOR_CLASS_NAME}>
      <FaceLivenessDetectorProvider componentProps={props} service={service}>
        <Flex
          direction="column"
          ref={currElementRef}
          className={LivenessClassNames.CheckContainer}
        >
          <LivenessCheck
            instructionDisplayText={instructionDisplayText}
            hintDisplayText={hintDisplayText}
            cameraDisplayText={cameraDisplayText}
            streamDisplayText={streamDisplayText}
            errorDisplayText={errorDisplayText}
            components={components}
          />
        </Flex>
      </FaceLivenessDetectorProvider>
    </View>
  );
});

FaceLivenessDetectorCore.displayName = 'FaceLivenessDetectorCore';

export default FaceLivenessDetectorCore;
