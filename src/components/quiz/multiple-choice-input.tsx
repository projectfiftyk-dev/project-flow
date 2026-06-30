import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

interface Option {
  id: string;
  text: string;
}

interface Props {
  options: Option[];
  onSelect: (optionId: string) => void;
}

export function MultipleChoiceInput({ options, onSelect }: Props) {
  const [selected, setSelected] = useState<string | null>(null);

  function handlePress(id: string) {
    setSelected(id);
    onSelect(id);
  }

  return (
    <View style={styles.container}>
      {options.map((option) => (
        <Pressable
          key={option.id}
          style={[styles.option, selected === option.id && styles.optionSelected]}
          onPress={() => handlePress(option.id)}
          disabled={selected !== null}
        >
          <Text style={[styles.optionText, selected === option.id && styles.optionTextSelected]}>
            {option.text}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  option: {
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#fff',
  },
  optionSelected: {
    borderColor: '#000',
    backgroundColor: '#000',
  },
  optionText: {
    fontSize: 15,
    color: '#000',
  },
  optionTextSelected: {
    color: '#fff',
  },
});
