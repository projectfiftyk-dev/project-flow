import { useState } from 'react';
import { View, TextInput, Pressable, Text, StyleSheet } from 'react-native';

interface Props {
  onSubmit: (value: number) => void;
}

export function NumericInput({ onSubmit }: Props) {
  const [raw, setRaw] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit() {
    const value = Number(raw);
    if (!raw.trim() || isNaN(value)) return;
    setSubmitted(true);
    onSubmit(value);
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={raw}
        onChangeText={setRaw}
        keyboardType="numeric"
        placeholder="Enter a number"
        editable={!submitted}
        returnKeyType="done"
        onSubmitEditing={handleSubmit}
      />
      <Pressable
        style={[styles.button, (!raw.trim() || submitted) && styles.buttonDisabled]}
        onPress={handleSubmit}
        disabled={!raw.trim() || submitted}
      >
        <Text style={styles.buttonLabel}>Confirm</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 14,
    fontSize: 18,
    backgroundColor: '#fff',
  },
  button: {
    backgroundColor: '#000',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonLabel: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
