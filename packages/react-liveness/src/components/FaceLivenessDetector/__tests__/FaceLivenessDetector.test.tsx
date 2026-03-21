import * as React from 'react';
import { render, screen } from '@testing-library/react';
import { useActor, useInterpret } from '@xstate/react';

import { FaceLivenessDetector, FaceLivenessDetectorProps } from '..';
import type { FaceLivenessDetectorRef } from '..';
import { getMockedFunction, mockMatchMedia } from '../__mocks__/utils';
import { useMediaStreamInVideo, useLivenessActor } from '../hooks';

jest.mock('../../../styles.css', () => ({}));
jest.mock('@xstate/react');
jest.mock('../utils/helpers');
jest.mock('../hooks');

const mockUseActor = getMockedFunction(useActor);
const mockUseInterpret = getMockedFunction(useInterpret);
const mockUseLivenessActor = getMockedFunction(useLivenessActor);
const mockUseMediaStreamInVideo = getMockedFunction(useMediaStreamInVideo);
const mockMatches = jest.fn().mockImplementation(() => {
  return true;
});

describe('FaceLivenessDetector', () => {
  const mockActorState: any = {
    matches: mockMatches,
  };
  const mockActorSend = jest.fn();
  const mockService = {} as any;

  mockUseActor.mockReturnValue([mockActorState, mockActorSend]);
  mockUseInterpret.mockReturnValue(mockService);
  mockUseLivenessActor.mockReturnValue([mockActorState, mockActorSend]);
  mockUseMediaStreamInVideo.mockReturnValue({
    videoRef: { current: document.createElement('video') },
    videoHeight: 100,
    videoWidth: 100,
  });

  mockMatches.mockReturnValue(false);

  const defaultProps: FaceLivenessDetectorProps = {
    region: 'us-east-1',
    sessionId: 'sessionId',
    onAnalysisComplete: async () => {},
  };
  const livenessTestId = 'liveness-detector';
  const livenessCheckTestId = 'liveness-detector-check';

  beforeAll(() => {
    mockMatchMedia();
  });

  it('should render the flow by default', () => {
    render(<FaceLivenessDetector {...defaultProps} />);
    expect(screen.getByTestId(livenessTestId)).toBeInTheDocument();
  });

  /**
   * TODO: Update these to work with new disableStartScreenProp
   * since we've removed the Cancel button on the start screen
   * 
  it('should call the onUserCancel and onExit props on user cancel', () => {
    const onUserCancel = jest.fn();
    const onExit = jest.fn();

    render(
      <LivenessFlow
        {...defaultProps}
        onUserCancel={onUserCancel}
        onExit={onExit}
      />
    );

    userEvent.click(screen.getByRole('button', { name: cancelButtonName }));
    expect(onUserCancel).toHaveBeenCalledTimes(1);
    expect(onExit).toHaveBeenCalledTimes(1);
  });

  it('should not call onExit prop if the default is prevented in onUserCancel', () => {
    const onUserCancel = jest.fn((event: CustomEvent) => {
      event.preventDefault();
    });
    const onExit = jest.fn();

    render(
      <LivenessFlow
        {...defaultProps}
        onUserCancel={onUserCancel}
        onExit={onExit}
      />
    );

    userEvent.click(screen.getByRole('button', { name: cancelButtonName }));
    expect(onUserCancel).toHaveBeenCalledTimes(1);
    expect(onExit).not.toHaveBeenCalled();
  });
  */

  it('should show the check screen if disableInstructionScreen is true', () => {
    render(
      <FaceLivenessDetector {...defaultProps} disableStartScreen={true} />
    );
    expect(screen.queryByTestId(livenessCheckTestId)).toBeInTheDocument();
  });

  it('should expose getService through ref', () => {
    const ref = React.createRef<FaceLivenessDetectorRef>();

    render(<FaceLivenessDetector ref={ref} {...defaultProps} />);

    expect(ref.current).toBeDefined();
    expect(typeof ref.current?.getService).toBe('function');
    expect(ref.current?.getService()).toBe(mockService);
  });
});
