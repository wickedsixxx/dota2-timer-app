import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAudioPlayer } from 'expo-audio';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { AppState, Modal, Pressable, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import DefaultTimerScreen from './src/DefaultTimerScreen';
import HeroCard from './src/HeroCard';
import { HEROES, MAX_HEROES, getHeroCooldown } from './src/heroes';
import ObjectiveCard from './src/ObjectiveCard';
import SettingsScreen, { DEFAULT_SETTINGS } from './src/SettingsScreen';
import {
  COLORS,
  GLYPH_COOLDOWN,
  GLYPH_STYLE,
  OBJECTIVES,
  ROSHAN_MAX_RESPAWN,
  ROSHAN_MIN_RESPAWN,
  ROSHAN_STYLE,
  SOUND_OBJECTIVES,
  TORMENTOR_COOLDOWN,
  TORMENTOR_FIRST_SPAWN,
  TORMENTOR_STYLE,
  formatTime,
  getDynamicColor,
  getObjectiveState,
  getTimerGroup,
  isSpawnMoment,
} from './src/objectives';

const PREPARATION_TIME = -90;
const TICK_MS = 250;
const BLINK_FRAME_MS = 50;
const SETTINGS_KEY = '@settings';
const VISIBLE_TIMERS_KEY = '@visible_timers';
const TIMER_ROWS = [
  { start: 0, end: 2, size: 'two' },
  { start: 2, end: 4, size: 'two' },
  { start: 4, end: 7, size: 'three' },
];

const countdownRank = (card) =>
  card.remaining === null || card.remaining === undefined ? Infinity : Math.ceil(card.remaining);

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('menu');
  const [gameTime, setGameTime] = useState(PREPARATION_TIME);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isEditModalVisible, setEditModalVisible] = useState(false);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [glyphLastUsed, setGlyphLastUsed] = useState(null);
  const [tormentorLastUsed, setTormentorLastUsed] = useState(null);
  const [roshanDiedAt, setRoshanDiedAt] = useState(null);
  // Which objective cards appear on the Timers screen (persisted).
  const [visibleTimers, setVisibleTimers] = useState({});
  // Selected heroes: { id, shown, level, usedAt, agh, octarine }. Session only, never persisted.
  const [heroEntries, setHeroEntries] = useState([]);

  const appState = useRef(AppState.currentState);
  const startTimeRef = useRef(null);
  const baseTimeRef = useRef(PREPARATION_TIME);
  const lastProcessedRef = useRef(null);

  // --- 1. TIME ---
  const [clockSeconds, setClockSeconds] = useState(PREPARATION_TIME);

  // Reads the wall clock into state: whole seconds for game logic, fractional for blinking.
  const updateTime = () => {
    if (startTimeRef.current !== null) {
      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      setGameTime(baseTimeRef.current + Math.floor(elapsed));
      setClockSeconds(baseTimeRef.current + elapsed);
    }
  };

  const preciseTime = isTimerRunning ? Math.max(clockSeconds, gameTime) : gameTime;

  // --- 2. STORAGE ---
  useEffect(() => {
    const loadData = async () => {
      try {
        const savedStartTime = await AsyncStorage.getItem('@start_time');
        const savedBaseTime = await AsyncStorage.getItem('@base_time');
        const savedIsRunning = await AsyncStorage.getItem('@is_running');
        const savedSettings = await AsyncStorage.getItem(SETTINGS_KEY);
        const savedVisibleTimers = await AsyncStorage.getItem(VISIBLE_TIMERS_KEY);
        if (savedVisibleTimers) setVisibleTimers(JSON.parse(savedVisibleTimers));

        if (savedSettings) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(savedSettings) });

        if (savedIsRunning === 'true' && savedStartTime) {
          startTimeRef.current = parseInt(savedStartTime);
          baseTimeRef.current = parseInt(savedBaseTime);
          setIsTimerRunning(true);
          updateTime();
        } else if (savedBaseTime) {
          const bTime = parseInt(savedBaseTime);
          baseTimeRef.current = bTime;
          setGameTime(bTime);
        }
      } catch (e) { console.error('Load Error', e); }
    };
    loadData();
  }, []);

  const changeSettings = (patch) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  };

  const toggleTimerVisibility = (groupId) => {
    const next = { ...visibleTimers, [groupId]: visibleTimers[groupId] === false };
    setVisibleTimers(next);
    AsyncStorage.setItem(VISIBLE_TIMERS_KEY, JSON.stringify(next));
  };

  const updateHero = (id, patch) =>
    setHeroEntries((entries) => entries.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry)));

  const addHero = (id) =>
    setHeroEntries((entries) =>
      entries.length >= MAX_HEROES || entries.some((e) => e.id === id)
        ? entries
        : [...entries, { id, shown: true, level: null, usedAt: null, agh: false, octarine: false }],
    );

  const getHeroRemaining = (entry, t) => {
    const hero = HEROES.find((h) => h.id === entry.id);
    if (!hero || entry.usedAt === null) return null;
    const remaining = getHeroCooldown(hero, entry.level, entry) - (t - entry.usedAt);
    return remaining > 0 ? remaining : null;
  };

  // --- 3. SOUND & HAPTICS ---
  const playSound = async (soundAsset) => {
    if (!settings.soundOn || settings.volume <= 0) return;
    try {
      const player = createAudioPlayer(soundAsset);
      player.volume = settings.volume / 100;
      const subscription = player.addListener('playbackStatusUpdate', (status) => {
        if (status.didJustFinish) {
          subscription.remove();
          player.remove();
        }
      });
      player.play();
    } catch (error) {
      console.log('An error occurred while playing the sound effect', error);
    }
  };

  const vibrate = (type) => {
    if (!settings.vibrationOn) return;
    if (type === 'tick') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    else Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  // --- 4. COOLDOWN HELPERS ---
  const getRoshanState = (t) => {
    if (roshanDiedAt === null) return { phase: 'alive', remaining: null };
    const minTime = roshanDiedAt + ROSHAN_MIN_RESPAWN;
    const maxTime = roshanDiedAt + ROSHAN_MAX_RESPAWN;
    if (t < minTime) return { phase: 'dead', remaining: minTime - t };
    if (t < maxTime) return { phase: 'window', remaining: maxTime - t };
    return { phase: 'alive', remaining: null };
  };

  const getCooldownState = (lastUsed, cooldown, t) => {
    if (lastUsed === null) return { remaining: null, ready: true };
    const remaining = cooldown - (t - lastUsed);
    if (remaining <= 0) return { remaining: null, ready: true };
    return { remaining, ready: false };
  };

  // --- 5. CARDS (single source of truth for rendering and events) ---
  const buildCards = (t, displayT) => {
    const runeDef = displayT < 240 ? OBJECTIVES.water : OBJECTIVES.power;
    const cyclic = (def) => {
      const shown = getObjectiveState(def, displayT);
      const live = getObjectiveState(def, t);
      return {
        key: def.key, title: def.title, image: def.image, color: def.color,
        text: formatTime(shown.remaining), remaining: live.remaining, flash: live.flash && t >= 0,
        spawnNow: isSpawnMoment(def, displayT),
      };
    };

    const roshanShown = getRoshanState(displayT);
    const roshanLive = getRoshanState(t);
    const roshan = {
      key: 'roshan', ...ROSHAN_STYLE,
      text: roshanShown.phase === 'alive' ? (roshanDiedAt === null ? 'Click' : 'Alive') : formatTime(roshanShown.remaining),
      valueColor: roshanShown.phase === 'window' ? '#F6AD55' : roshanShown.phase === 'dead' ? '#FC8181' : 'white',
      remaining: roshanLive.remaining,
      spawnNow: roshanDiedAt !== null && displayT === roshanDiedAt + ROSHAN_MIN_RESPAWN,
      onPress: () => { if (gameTime >= 0 && roshanShown.phase === 'alive') setRoshanDiedAt(gameTime); },
      onLongPress: () => setRoshanDiedAt(null),
    };

    const tormentorLocked = displayT < TORMENTOR_FIRST_SPAWN;
    const tormentorShown = getCooldownState(tormentorLastUsed, TORMENTOR_COOLDOWN, displayT);
    const tormentorLive = getCooldownState(tormentorLastUsed, TORMENTOR_COOLDOWN, t);
    const tormentor = {
      key: 'tormentor', ...TORMENTOR_STYLE,
      text: tormentorLocked ? '20:00' : tormentorShown.ready ? 'Ready' : formatTime(tormentorShown.remaining),
      valueColor: tormentorLocked ? COLORS.muted : tormentorShown.ready ? COLORS.ready : getDynamicColor(tormentorShown.remaining, TORMENTOR_COOLDOWN),
      dimmed: tormentorLocked,
      remaining: tormentorLocked ? (t >= 0 ? TORMENTOR_FIRST_SPAWN - t : null) : tormentorLive.remaining,
      spawnNow: displayT === TORMENTOR_FIRST_SPAWN || (tormentorLastUsed !== null && displayT === tormentorLastUsed + TORMENTOR_COOLDOWN),
      onPress: tormentorLocked ? undefined : () => setTormentorLastUsed(gameTime),
    };

    const glyphShown = getCooldownState(glyphLastUsed, GLYPH_COOLDOWN, displayT);
    const glyphLive = getCooldownState(glyphLastUsed, GLYPH_COOLDOWN, t);
    const glyph = {
      key: 'glyph', ...GLYPH_STYLE,
      text: glyphShown.ready ? 'Ready' : formatTime(glyphShown.remaining),
      valueColor: glyphShown.ready ? COLORS.ready : getDynamicColor(glyphShown.remaining, GLYPH_COOLDOWN),
      remaining: glyphLive.remaining,
      spawnNow: glyphLastUsed !== null && displayT === glyphLastUsed + GLYPH_COOLDOWN,
      onPress: () => setGlyphLastUsed(gameTime),
    };

    return {
      runeRow: [cyclic(OBJECTIVES.bounty), cyclic(runeDef)],
      lotusRow: [cyclic(OBJECTIVES.lotus), cyclic(OBJECTIVES.wisdom)],
      bottomRow: [roshan, tormentor, glyph],
    };
  };

  const cards = buildCards(preciseTime, gameTime);
  const allCards = [...cards.runeRow, ...cards.lotusRow, ...cards.bottomRow];
  const isWarning = allCards.some((c) => c.remaining !== null && c.remaining !== undefined && c.remaining <= settings.warnSeconds + 1 && c.remaining > 0);

  // Static: fixed layout. Dynamic: soonest objective first; cards with no
  // running countdown (ready / alive) keep their static order at the end.
  const orderedCards =
    settings.timerOrder === 'dynamic'
      ? [...allCards].sort((a, b) => countdownRank(a) - countdownRank(b))
      : allCards;

  const visibleCards = orderedCards.filter((card) => visibleTimers[getTimerGroup(card.key)] !== false);

  // --- 6. EVENTS (sounds, haptics) once per game second ---
  const processSecond = (s) => {
    for (const def of SOUND_OBJECTIVES) {
      if (isSpawnMoment(def, s)) playSound(def.sound);
    }
    const roshanMin = roshanDiedAt !== null && s === roshanDiedAt + ROSHAN_MIN_RESPAWN;
    if (roshanMin) playSound(ROSHAN_STYLE.sound);

    const snapshot = buildCards(s, s);
    const all = [...snapshot.runeRow, ...snapshot.lotusRow, ...snapshot.bottomRow];
    if (all.some((c) => c.spawnNow)) {
      vibrate('spawn');
    } else if (all.some((c) => c.remaining !== null && c.remaining !== undefined && c.remaining >= 1 && c.remaining <= settings.warnSeconds)) {
      vibrate('tick');
    }
  };

  useEffect(() => {
    if (!isTimerRunning) {
      lastProcessedRef.current = gameTime;
      return;
    }
    const last = lastProcessedRef.current;
    if (last === gameTime) return;
    lastProcessedRef.current = gameTime;
    // Catch up on at most one skipped second (e.g. after a short stall).
    const from = last !== null && gameTime > last && gameTime - last <= 2 ? last + 1 : gameTime;
    for (let s = from; s <= gameTime; s++) processSecond(s);
  }, [gameTime, isTimerRunning]);

  // --- 7. LOOPS ---
  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = setInterval(updateTime, TICK_MS);
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  // Fast redraw loop, only while something is blinking.
  useEffect(() => {
    if (!(isTimerRunning && isWarning)) return;
    const interval = setInterval(() => updateTime(), BLINK_FRAME_MS);
    return () => clearInterval(interval);
  }, [isTimerRunning, isWarning]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        if (isTimerRunning) updateTime();
      }
      appState.current = nextAppState;
    });
    return () => subscription.remove();
  }, [isTimerRunning]);

  useEffect(() => {
    if (isTimerRunning && settings.keepAwake) activateKeepAwakeAsync('dota2-timer');
    else deactivateKeepAwake('dota2-timer');
    return () => { deactivateKeepAwake('dota2-timer'); };
  }, [isTimerRunning, settings.keepAwake]);

  // --- 8. CONTROLS ---
  const toggleTimer = async () => {
    const newStatus = !isTimerRunning;
    if (newStatus) {
      const now = Date.now();
      startTimeRef.current = now;
      baseTimeRef.current = gameTime;
      await AsyncStorage.setItem('@start_time', now.toString());
      await AsyncStorage.setItem('@base_time', gameTime.toString());
      await AsyncStorage.setItem('@is_running', 'true');
    } else {
      await AsyncStorage.setItem('@is_running', 'false');
      await AsyncStorage.setItem('@base_time', gameTime.toString());
      startTimeRef.current = null;
    }
    setIsTimerRunning(newStatus);
  };

  const resetTimer = async () => {
    setIsTimerRunning(false);
    setGameTime(PREPARATION_TIME);
    baseTimeRef.current = PREPARATION_TIME;
    startTimeRef.current = null;
    setGlyphLastUsed(null);
    setTormentorLastUsed(null);
    setRoshanDiedAt(null);
    setHeroEntries([]);

    await AsyncStorage.setItem('@is_running', 'false');
    await AsyncStorage.setItem('@base_time', PREPARATION_TIME.toString());
    await AsyncStorage.removeItem('@start_time');
    setEditModalVisible(false);
  };

  const adjustMinutes = (amount) => {
    if (isTimerRunning) {
      // Shift the start point; the second-by-second flow is untouched.
      startTimeRef.current -= amount * 1000;
      updateTime();
    } else {
      const newBase = baseTimeRef.current + amount;
      baseTimeRef.current = newBase;
      setGameTime(newBase);
      AsyncStorage.setItem('@base_time', newBase.toString());
    }
  };

  // --- 9. SCREENS ---
  const renderCard = (card, size) => (
    <ObjectiveCard
      key={card.key}
      title={card.title}
      image={card.image}
      text={card.text}
      valueColor={card.valueColor}
      color={card.color}
      remaining={card.remaining}
      warnSeconds={settings.warnSeconds}
      flash={card.flash}
      dimmed={card.dimmed}
      size={size}
      onPress={card.onPress}
      onLongPress={card.onLongPress}
    />
  );

  const menuContent = (
    <View style={styles.screenContainer}>
      <View style={styles.headerSection}>
        <Text style={styles.mainTitle}>Dota 2 Timer</Text>
        <Text style={styles.subTitle}>Own the objectives. Own the game.</Text>
      </View>

      <View style={styles.buttonGrid}>
        <View style={styles.gridRow}>
          <TouchableOpacity style={[styles.menuCard, styles.tealCard]} onPress={() => setCurrentScreen('timers')}>
            <Ionicons name="timer-outline" size={36} color="white" />
            <Text style={styles.cardLabel}>Timers</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.menuCard, styles.purpleCard]} onPress={() => setCurrentScreen('defaults')}>
            <MaterialCommunityIcons name="chart-bar" size={36} color="white" />
            <Text style={styles.cardLabel}>Default Timer</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.gridRow}>
          <TouchableOpacity style={[styles.menuCard, styles.greyCard]} onPress={() => setCurrentScreen('settings')}>
            <Ionicons name="settings-outline" size={34} color="white" />
            <Text style={styles.cardLabel}>Settings</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.menuCard, styles.orangeCard]} onPress={() => setCurrentScreen('about')}>
            <Ionicons name="information-circle-outline" size={38} color="white" />
            <Text style={styles.cardLabel}>About</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const timerContent = (
    <View style={styles.screenContainer}>
      <TouchableOpacity onPress={() => setCurrentScreen('menu')} style={styles.navigationButton}>
        <Ionicons name="arrow-back" size={24} color="white" />
        <Text style={styles.navigationText}>Menu</Text>
      </TouchableOpacity>

      <View style={styles.masterTimerWrapper}>
        <TouchableOpacity
          style={[styles.masterButton, isTimerRunning && styles.masterButtonActive]}
          onPress={toggleTimer}
          onLongPress={() => setEditModalVisible(true)}
          delayLongPress={600}
        >
          <Text style={styles.masterTimeText}>{formatTime(gameTime)}</Text>
          <Text style={styles.masterStatusText}>{isTimerRunning ? 'PAUSE' : 'START'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {TIMER_ROWS.map((row) => {
          const rowCards = visibleCards.slice(row.start, row.end);
          if (rowCards.length === 0) return null;
          return (
            <View key={row.start} style={[styles.timerRow, row.size === 'two' && styles.centerRow]}>
              {rowCards.map((c) => renderCard(c, row.size))}
            </View>
          );
        })}
        {heroEntries.filter((entry) => entry.shown).map((entry) => {
          const hero = HEROES.find((h) => h.id === entry.id);
          if (!hero) return null;
          return (
            <HeroCard
              key={entry.id}
              hero={hero}
              entry={entry}
              remaining={getHeroRemaining(entry, preciseTime)}
              warnSeconds={settings.warnSeconds}
              onStartLevel={(level) => updateHero(entry.id, { level, usedAt: gameTime })}
              onToggleAgh={() => updateHero(entry.id, { agh: !entry.agh })}
              onToggleOctarine={() => updateHero(entry.id, { octarine: !entry.octarine })}
            />
          );
        })}
        <Text style={styles.hintText}>Roshan: tap when he dies, hold to clear</Text>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );

  const aboutContent = (
    <View style={styles.screenContainer}>
      <TouchableOpacity onPress={() => setCurrentScreen('menu')} style={styles.navigationButton}>
        <Ionicons name="arrow-back" size={24} color="white" />
        <Text style={styles.navigationText}>Menu</Text>
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false} style={{ marginTop: 20 }}>
        <View style={styles.headerSection}>
          <MaterialCommunityIcons name="sword-cross" size={60} color="#FFA500" />
          <Text style={styles.mainTitle}>Dota 2 Timer</Text>
          <Text style={[styles.subTitle, { color: '#FFA500' }]}>v0.8.4-alpha</Text>
        </View>

        <View style={styles.aboutCard}>
          <Text style={styles.aboutText}>
            Bu uygulama, Dota 2 arenalarında saniyelerin ve objelerin önemini bilen oyuncular için bir *koçluk aracı* olarak tasarlanmıştır.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Özellikler</Text>
        <View style={styles.featureItem}>
          <Ionicons name="checkmark-circle" size={20} color="#48BB78" />
          <Text style={styles.featureText}>özellik3</Text>
        </View>
        <View style={styles.featureItem}>
          <Ionicons name="checkmark-circle" size={20} color="#48BB78" />
          <Text style={styles.featureText}>özellik2</Text>
        </View>
        <View style={styles.featureItem}>
          <Ionicons name="checkmark-circle" size={20} color="#48BB78" />
          <Text style={styles.featureText}>özelllik1</Text>
        </View>

        <Text style={styles.sectionTitle}>Legal Notice</Text>
        <Text style={styles.legalText}>
          Dota 2 is a registered trademark of Valve Corporation. This application is a fan-made project with no official affiliation with Valve. All in-game assets are property of Valve Corporation.
        </Text>

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      {currentScreen === 'menu' && menuContent}
      {currentScreen === 'timers' && timerContent}
      {currentScreen === 'about' && aboutContent}
      {currentScreen === 'defaults' && (
        <DefaultTimerScreen
          heroList={settings.heroList}
          visibleTimers={visibleTimers}
          onToggleTimer={toggleTimerVisibility}
          heroEntries={heroEntries}
          onAddHero={addHero}
          onToggleHero={(id) => updateHero(id, { shown: !heroEntries.find((e) => e.id === id).shown })}
          onRemoveHero={(id) => setHeroEntries((entries) => entries.filter((e) => e.id !== id))}
          onBack={() => setCurrentScreen('menu')}
        />
      )}
      {currentScreen === 'settings' && (
        <SettingsScreen settings={settings} onChange={changeSettings} onBack={() => setCurrentScreen('menu')} />
      )}

      {/* DÜZENLEME MODAL (PENCERESİ) */}
      {/* Closes on a tap outside the card and on the Android back button. */}
      <Modal
        visible={isEditModalVisible}
        transparent
        statusBarTranslucent
        onRequestClose={() => setEditModalVisible(false)}
      >
        <Pressable style={styles.editOverlay} onPress={() => setEditModalVisible(false)}>
          {/* Inner Pressable swallows taps so only the dim backdrop closes the popup. */}
          <Pressable style={styles.editCard} onPress={() => {}}>
            <Text style={styles.editTitle}>Change Timer</Text>

            <View style={styles.editRow}>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => adjustMinutes(-60)}
              >
                <Text style={styles.editBtnText}>-1 min</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => adjustMinutes(60)}
              >
                <Text style={styles.editBtnText}>+1 min</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.resetBtn} onPress={resetTimer}>
              <Text style={styles.resetBtnText}>Reset</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0F1219' },
  screenContainer: { flex: 1, paddingHorizontal: 20 },
  headerSection: { marginTop: 40, marginBottom: 40, alignItems: 'center' },
  mainTitle: { color: '#FFFFFF', fontSize: 28, fontWeight: 'bold' },
  subTitle: { color: '#8A92A6', fontSize: 16, marginTop: 4 },
  buttonGrid: { width: '100%' },
  gridRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  menuCard: { width: '48%', aspectRatio: 1, borderRadius: 20, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1A1F2B' },
  cardLabel: { color: 'white', fontSize: 15, marginTop: 12, fontWeight: '600' },
  tealCard: { backgroundColor: '#00D2B8' },
  purpleCard: { backgroundColor: '#8A2BE2' },
  greyCard: { backgroundColor: '#2A2F3B' },
  orangeCard: { backgroundColor: '#FFA500' },
  navigationButton: { flexDirection: 'row', alignItems: 'center', marginTop: 20 },
  navigationText: { color: 'white', marginLeft: 8, fontSize: 16 },
  masterTimerWrapper: { alignItems: 'center', marginTop: 50, marginBottom: 50 },
  masterButton: { width: 220, height: 90, backgroundColor: '#1A1F2B', borderRadius: 25, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#E53E3E' },
  masterButtonActive: { borderColor: '#48BB78', backgroundColor: '#1E2533' },
  masterTimeText: { color: 'white', fontSize: 36, fontWeight: 'bold' },
  masterStatusText: { color: '#8A92A6', fontSize: 11, fontWeight: '800', marginTop: 4 },
  timerRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  centerRow: { justifyContent: 'center', gap: 15 },
  subTimerCardThree: { width: '31%', backgroundColor: '#1A1F2B', borderRadius: 15, paddingVertical: 12, alignItems: 'center' },
  subTimerCardTwo: { width: '45%', backgroundColor: '#1A1F2B', borderRadius: 15, paddingVertical: 12, alignItems: 'center' },
  iconBox: { width: 50, height: 50, backgroundColor: '#0F1219', borderRadius: 12, overflow: 'hidden' },
  buttonImage: { width: '100%', height: '100%', resizeMode: 'contain' },
  subTimerTitle: { color: '#8A92A6', fontSize: 13 },
  subTimerValue: { color: 'white', fontSize: 15, fontWeight: 'bold' },
  editOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  editCard: {
    width: '80%',
    backgroundColor: '#1A1F2B',
    borderRadius: 25,
    padding: 25,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A3142',
  },

  aboutCard: {
    backgroundColor: '#1A1F2B',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
  },
  aboutText: {
    color: '#8A92A6',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
  },
  sectionTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    marginTop: 10,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 10,
  },
  featureText: {
    color: '#D1D5DB',
    fontSize: 14,
  },
  legalText: {
    color: '#4B5563',
    fontSize: 12,
    fontStyle: 'italic',
    lineHeight: 18,
    marginTop: 10,
  },

  editTitle: { color: 'white', fontSize: 18, fontWeight: 'bold', marginBottom: 20 },
  editRow: { flexDirection: 'row', gap: 15 },
  editBtn: { backgroundColor: '#2A3142', padding: 15, borderRadius: 12, minWidth: 80, alignItems: 'center' },
  editBtnText: { color: 'white', fontWeight: '600' },
  resetBtn: { backgroundColor: '#E53E3E', width: '100%', padding: 15, borderRadius: 12, marginTop: 20, alignItems: 'center' },
  resetBtnText: { color: 'white', fontWeight: 'bold' },
  hintText: { color: '#4B5563', fontSize: 12, textAlign: 'center' }
});