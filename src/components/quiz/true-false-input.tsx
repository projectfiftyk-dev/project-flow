import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

interface Props {
  onSelect: (value: boolean) => void;
}

export function TrueFalseInput({ onSelect }: Props) {
  const [selected, setSelected] = useState<boolean | null>(null);

  function handlePress(value: boolean) {
    setSelected(value);
    onSelect(value);
  }

  return (
    <View style={styles.container}>
      {([true, false] as const).map((value) => (
        <Pressable
          key={String(value)}
          style={[styles.button, selected === value && styles.buttonSelected]}
          onPress={() => handlePress(value)}
          disabled={selected !== null}
        >
          <Text style={[styles.label, selected === value && styles.labelSelected]}>
            {value ? 'True' : 'False'}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  buttonSelected: {
    borderColor: '#000',
    backgroundColor: '#000',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  labelSelected: {
    color: '#fff',
  },
});
