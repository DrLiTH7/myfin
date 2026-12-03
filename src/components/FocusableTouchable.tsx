import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, type TouchableOpacityProps } from 'react-native';

import { component, stroke } from '@/src/theme/theme';

export function FocusableTouchable({ style, onFocus, onBlur, ...props }: TouchableOpacityProps) {
  const [focused, setFocused] = useState(false);

  return (
    <TouchableOpacity
      {...props}
      style={[style, focused && styles.focus]}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
    />
  );
}

const styles = StyleSheet.create({
  focus: {
    outlineStyle: 'solid',
    outlineColor: component.field.focusBorder,
    outlineWidth: stroke.focus,
    outlineOffset: stroke.focus,
  },
});
