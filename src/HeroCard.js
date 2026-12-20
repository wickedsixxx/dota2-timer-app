import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AGHANIMS_IMAGE, OCTARINE_IMAGE } from './heroes';
import { mixColor } from './ObjectiveCard';
import { blinkOpacity, formatTime } from './objectives';

const HERO_COLOR = '#5B8DEF';
const LEVELS = ['L1', 'L2', 'L3'];

export default function HeroCard({ hero, entry, remaining, warnSeconds, onStartLevel, onToggleAgh, onToggleOctarine }) {
  const intensity = blinkOpacity(remaining, warnSeconds);
  const isBright = intensity > 0.5;
  const textColor = isBright ? '#0F1219' : 'white';
  const hasCooldowns = Boolean(hero.cooldowns);
  const status = !hasCooldowns ? 'No CD' : remaining === null ? 'Ready' : formatTime(Math.ceil(remaining));

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: mixColor(HERO_COLOR, intensity), borderColor: mixColor(HERO_COLOR, Math.min(1, intensity * 1.2)) },
      ]}
    >
      <View style={styles.leftColumn}>
        <View style={styles.heroImageBox}>
          {hero.image ? (
            <Image source={hero.image} style={styles.image} />
          ) : (
            <Text style={styles.initials}>{hero.name.slice(0, 2).toUpperCase()}</Text>
          )}
        </View>
        <View style={styles.levelGroup}>
          {LEVELS.map((label, index) => (
            <TouchableOpacity
              key={label}
              disabled={!hasCooldowns}
              style={[styles.levelButton, entry.level === index && remaining !== null && styles.levelButtonActive]}
              onPress={() => onStartLevel(index)}
            >
              <Text style={styles.levelText}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.rightColumn}>
        <Text style={[styles.name, { color: isBright ? '#0F1219' : '#8A92A6' }]} numberOfLines={1}>{hero.name}</Text>
        <Text style={[styles.status, { color: textColor }]}>{status}</Text>
        <View style={styles.itemRow}>
          {hero.hasScepter && (
            <TouchableOpacity onPress={onToggleAgh} style={[styles.itemBox, entry.agh && styles.itemBoxOn]}>
              <Image source={AGHANIMS_IMAGE} style={[styles.image, !entry.agh && styles.itemOff]} />
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={onToggleOctarine} style={[styles.itemBox, entry.octarine && styles.itemBoxOn]}>
            <Image source={OCTARINE_IMAGE} style={[styles.image, !entry.octarine && styles.itemOff]} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', borderRadius: 15, borderWidth: 2, padding: 12, marginBottom: 15, gap: 14 },
  leftColumn: { alignItems: 'center', gap: 8 },
  heroImageBox: { width: 112, height: 63, backgroundColor: '#0F1219', borderRadius: 12, overflow: 'hidden' },
  image: { width: '100%', height: '100%', resizeMode: 'contain' },
  initials: { color: 'white', fontSize: 20, fontWeight: 'bold', textAlign: 'center', lineHeight: 63 },
  levelGroup: { flexDirection: 'row', backgroundColor: '#0F1219', borderRadius: 12, padding: 4, gap: 4 },
  levelButton: { backgroundColor: '#2A3142', borderRadius: 8, paddingVertical: 6, paddingHorizontal: 9 },
  levelButtonActive: { backgroundColor: '#5B8DEF' },
  levelText: { color: 'white', fontSize: 12, fontWeight: '700' },
  rightColumn: { flex: 1, justifyContent: 'space-between' },
  name: { fontSize: 14, fontWeight: '600' },
  status: { fontSize: 26, fontWeight: 'bold' },
  itemRow: { flexDirection: 'row', gap: 10 },
  itemBox: { width: 34, height: 34, borderRadius: 8, backgroundColor: '#0F1219', overflow: 'hidden', borderWidth: 2, borderColor: 'transparent' },
  itemBoxOn: { borderColor: '#48BB78' },
  itemOff: { opacity: 0.35 },
});
