import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { HEROES, MAX_HEROES } from './heroes';
import { TIMER_GROUPS } from './objectives';

function CheckBox({ checked, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.checkBox, checked && styles.checkBoxOn]}>
      {checked ? <Ionicons name="checkmark" size={18} color="#0F1219" /> : null}
    </TouchableOpacity>
  );
}

export default function DefaultTimerScreen({ heroList, visibleTimers, onToggleTimer, heroEntries, onAddHero, onToggleHero, onRemoveHero, onBack }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const available = HEROES.filter(
    (hero) => (heroList === 'all' || !hero.extra) && !heroEntries.some((entry) => entry.id === hero.id),
  );
  const isFull = heroEntries.length >= MAX_HEROES;

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onBack} style={styles.back}>
        <Ionicons name="arrow-back" size={24} color="white" />
        <Text style={styles.backText}>Menu</Text>
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Default Timer</Text>

        <Text style={styles.section}>Timers</Text>
        {TIMER_GROUPS.map((group) => (
          <View key={group.id} style={styles.row}>
            <Text style={styles.label}>{group.label}</Text>
            <CheckBox checked={visibleTimers[group.id] !== false} onPress={() => onToggleTimer(group.id)} />
          </View>
        ))}

        <Text style={styles.section}>Heroes ({heroEntries.length}/{MAX_HEROES})</Text>
        <TouchableOpacity
          style={[styles.dropdown, isFull && styles.disabled]}
          disabled={isFull}
          onPress={() => setDropdownOpen((open) => !open)}
        >
          <Text style={styles.label}>{isFull ? 'Maximum reached' : 'Add hero'}</Text>
          <Ionicons name={dropdownOpen ? 'chevron-up' : 'chevron-down'} size={20} color="white" />
        </TouchableOpacity>

        {dropdownOpen && !isFull && (
          <View style={styles.dropdownList}>
            <ScrollView nestedScrollEnabled style={{ maxHeight: 240 }}>
              {available.length === 0 && <Text style={styles.empty}>No heroes left</Text>}
              {available.map((hero) => (
                <TouchableOpacity
                  key={hero.id}
                  style={styles.dropdownItem}
                  onPress={() => {
                    onAddHero(hero.id);
                    setDropdownOpen(false);
                  }}
                >
                  <Text style={styles.label}>{hero.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {heroEntries.map((entry) => {
          const hero = HEROES.find((h) => h.id === entry.id);
          return (
            <View key={entry.id} style={styles.row}>
              <TouchableOpacity onPress={() => onRemoveHero(entry.id)} style={styles.remove}>
                <Ionicons name="close-circle" size={22} color="#E53E3E" />
              </TouchableOpacity>
              <Text style={[styles.label, { flex: 1 }]}>{hero ? hero.name : entry.id}</Text>
              <CheckBox checked={entry.shown} onPress={() => onToggleHero(entry.id)} />
            </View>
          );
        })}
        <Text style={styles.note}>Selected heroes reset when the app restarts or the timer is reset.</Text>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20 },
  back: { flexDirection: 'row', alignItems: 'center', marginTop: 20 },
  backText: { color: 'white', marginLeft: 8, fontSize: 16 },
  title: { color: 'white', fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginTop: 20, marginBottom: 10 },
  section: { color: '#8A92A6', fontSize: 13, fontWeight: '700', marginTop: 20, marginBottom: 8, textTransform: 'uppercase' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#1A1F2B', borderRadius: 15, padding: 15, marginBottom: 10, gap: 10 },
  label: { color: 'white', fontSize: 16 },
  checkBox: { width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: '#4B5563', alignItems: 'center', justifyContent: 'center' },
  checkBoxOn: { backgroundColor: '#00D2B8', borderColor: '#00D2B8' },
  dropdown: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#2A3142', borderRadius: 15, padding: 15, marginBottom: 10 },
  disabled: { opacity: 0.5 },
  dropdownList: { backgroundColor: '#1A1F2B', borderRadius: 15, marginBottom: 10, borderWidth: 1, borderColor: '#2A3142' },
  dropdownItem: { padding: 15, borderBottomWidth: 1, borderBottomColor: '#2A3142' },
  empty: { color: '#8A92A6', padding: 15 },
  remove: { marginRight: 2 },
  note: { color: '#4B5563', fontSize: 12, fontStyle: 'italic', marginTop: 4 },
});
