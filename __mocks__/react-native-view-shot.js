import React from 'react';
import {View} from 'react-native';

const ViewShot = React.forwardRef((props, ref) => {
  React.useImperativeHandle(ref, () => ({
    capture: jest.fn().mockResolvedValue('/tmp/test-image.png'),
  }));
  return <View {...props}>{props.children}</View>;
});

export default ViewShot;
