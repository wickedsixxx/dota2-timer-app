import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { blinkOpacity } from './objectives';

const IDLE_BACKGROUND = [26, 31, 43]; // #1A1F2B

const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

// Linear mix between the idle card background and the objective color.
export const mixColor = (hex, amount) => {
  const target = hexToRgb(hex);
  const [r, g, b] = IDLE_BACKGROUND.map((base, i) => Math.round(base + (target[i] - base) * amount));
  return `rgb(${r}, ${g}, ${b})`;
};

export default function ObjectiveCard({
  title,
  image,
  text,
  valueColor = 'white',
  color,
  remaining,
  warnSeconds,
  flash,
  dimmed,
  size = 'two',
  onPress,
  onLongPress,
}) {
  const intensity = flash ? 1 : blinkOpacity(remaining, warnSeconds);
  const interactive = Boolean(onPress || onLongPress);
  const isBright = intensity > 0.5;

  // The whole cell (background, border and the area behind the numbers) pulses.
  const cellStyle = {
    backgroundColor: mixColor(color, intensity),
    borderColor: mixColor(color, Math.min(1, intensity * 1.2)),
  };

  return (
    <TouchableOpacity
      activeOpacity={interactive ? 0.7 : 1}
      disabled={!interactive}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={600}
      style={[styles.card, size === 'three' ? styles.cardThree : styles.cardTwo, cellStyle, dimmed && { opacity: 0.4 }]}
    >
      <View style={styles.iconBox}>
        <Image source={image} style={styles.image} />
      </View>
      <Text style={[styles.title, isBright && styles.titleBright]}>{title}</Text>
      <Text style={[styles.value, { color: isBright ? '#0F1219' : valueColor }]}>{text}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 15, borderWidth: 2, paddingVertical: 12, alignItems: 'center' },
  cardTwo: { width: '45%' },
  cardThree: { width: '31%' },
  iconBox: { width: 50, height: 50, backgroundColor: '#0F1219', borderRadius: 12, overflow: 'hidden' },
  image: { width: '100%', height: '100%', resizeMode: 'contain' },
  title: { color: '#8A92A6', fontSize: 13 },
  titleBright: { color: '#0F1219' },
  value: { fontSize: 15, fontWeight: 'bold' },
});
