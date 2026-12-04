import { useState } from 'react';
import type { TextInputProps } from 'react-native';

import { TextField } from '@/components/text-field';

type Props<T> = Omit<TextInputProps, 'value' | 'onChangeText' | 'onBlur'> & {
  label: string;
  initialText: string;
  parse: (text: string) => T | null;
  onCommit: (value: T) => void;
  errorMessage: string;
};

/**
 * Free text edited locally and committed whenever it parses, so no edit is lost when the screen
 * closes with the field still focused. `errorMessage` shows after leaving an invalid field.
 */
export function CommitField<T>({ initialText, parse, onCommit, errorMessage, ...rest }: Props<T>) {
  const [text, setText] = useState(initialText);
  const [invalid, setInvalid] = useState(false);
  const change = (next: string) => {
    setText(next);
    const value = parse(next);
    if (value !== null) {
      setInvalid(false);
      onCommit(value);
    }
  };
  return (
    <TextField
      value={text}
      onChangeText={change}
      onBlur={() => setInvalid(parse(text) === null)}
      error={invalid ? errorMessage : null}
      {...rest}
    />
  );
}
