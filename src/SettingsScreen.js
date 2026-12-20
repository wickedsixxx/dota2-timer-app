import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

export const DEFAULT_SETTINGS = {
  soundOn: true,
  volume: 100,
  vibrationOn: true,
  keepAwake: true,
  warnSeconds: 10,
  timerOrder: 'static',
  heroList: 'specific',
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function SwitchRow({ label, hint, value, onValueChange }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowText}>
        <Text style={styles.label}>{label}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#2A3142', true: '#00D2B8' }}
        thumbColor="white"
      />
    </View>
  );
}

function StepperRow({ label, hint, value, suffix, onDecrease, onIncrease }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowText}>
        <Text style={styles.label}>{label}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
      <View style={styles.stepper}>
        <TouchableOpacity style={styles.stepBtn} onPress={onDecrease}>
          <Text style={styles.stepText}>-</Text>
        </TouchableOpacity>
        <Text style={styles.stepValue}>{value}{suffix}</Text>
        <TouchableOpacity style={styles.stepBtn} onPress={onIncrease}>
          <Text style={styles.stepText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function ChoiceRow({ label, hint, value, options, onChange }) {
  return (
    <View style={[styles.row, styles.choiceRow]}>
      <View style={styles.rowText}>
        <Text style={styles.label}>{label}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
      <View style={styles.choices}>
        {options.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[styles.choice, value === option.value && styles.choiceActive]}
            onPress={() => onChange(option.value)}
          >
            <Text style={[styles.choiceText, value === option.value && styles.choiceTextActive]}>{option.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

export default function SettingsScreen({ settings, onChange, onBack }) {
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onBack} style={styles.back}>
        <Ionicons name="arrow-back" size={24} color="white" />
        <Text style={styles.backText}>Menu</Text>
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Settings</Text>

        <Text style={styles.section}>Layout</Text>
        <ChoiceRow
          label="Timer order"
          hint="Static: fixed order. Dynamic: the objective closest to spawning moves to the top"
          value={settings.timerOrder}
          options={[{ value: 'static', label: 'Static' }, { value: 'dynamic', label: 'Dynamic' }]}
          onChange={(timerOrder) => onChange({ timerOrder })}
        />

        <ChoiceRow
          label="Hero list"
          hint="Which heroes can be added on the Default Timer screen"
          value={settings.heroList}
          options={[{ value: 'specific', label: 'Specific heroes' }, { value: 'all', label: 'All heroes' }]}
          onChange={(heroList) => onChange({ heroList })}
        />

        <Text style={styles.section}>Warning</Text>
        <StepperRow
          label="Blink starts at"
          hint="Seconds before an objective when the card starts blinking"
          value={settings.warnSeconds}
          suffix=" s"
          onDecrease={() => onChange({ warnSeconds: clamp(settings.warnSeconds - 1, 5, 20) })}
          onIncrease={() => onChange({ warnSeconds: clamp(settings.warnSeconds + 1, 5, 20) })}
        />
        <SwitchRow
          label="Vibration"
          hint="Tick every second during the warning, pulse on spawn"
          value={settings.vibrationOn}
          onValueChange={(vibrationOn) => onChange({ vibrationOn })}
        />

        <Text style={styles.section}>Sound</Text>
        <SwitchRow
          label="Sound effects"
          value={settings.soundOn}
          onValueChange={(soundOn) => onChange({ soundOn })}
        />
        <StepperRow
          label="Volume"
          value={settings.volume}
          suffix="%"
          onDecrease={() => onChange({ volume: clamp(settings.volume - 10, 0, 100) })}
          onIncrease={() => onChange({ volume: clamp(settings.volume + 10, 0, 100) })}
        />

        <Text style={styles.section}>Screen</Text>
        <SwitchRow
          label="Keep screen on"
          hint="While the timer is running"
          value={settings.keepAwake}
          onValueChange={(keepAwake) => onChange({ keepAwake })}
        />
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
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#1A1F2B', borderRadius: 15, padding: 15, marginBottom: 10 },
  rowText: { flex: 1, paddingRight: 10 },
  label: { color: 'white', fontSize: 16 },
  hint: { color: '#8A92A6', fontSize: 12, marginTop: 2 },
  choiceRow: { flexDirection: 'column', alignItems: 'stretch', gap: 12 },
  choices: { flexDirection: 'row', gap: 10 },
  choice: { flex: 1, backgroundColor: '#2A3142', paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  choiceActive: { backgroundColor: '#00D2B8' },
  choiceText: { color: '#8A92A6', fontWeight: '600' },
  choiceTextActive: { color: '#0F1219' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepBtn: { backgroundColor: '#2A3142', width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  stepText: { color: 'white', fontSize: 20, fontWeight: '600' },
  stepValue: { color: 'white', fontSize: 16, minWidth: 54, textAlign: 'center' },
});
