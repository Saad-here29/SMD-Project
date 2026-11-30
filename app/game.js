import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import DrawPile from '../src/components/DrawPile';
import OpponentSeat from '../src/components/OpponentSeat';
import PauseMenu from '../src/components/PauseMenu';
import PenaltyBanner from '../src/components/PenaltyBanner';
import PlayingCard from '../src/components/PlayingCard';
import ScreenBackground from '../src/components/ScreenBackground';
import SuitPicker from '../src/components/SuitPicker';
import { SUIT_NAMES, SUIT_SYMBOLS } from '../src/engine/constants';
import { getPlayableForCurrent, getTopCard } from '../src/engine/game';
import { useGame } from '../src/state/GameContext';
import { BOT_DELAY_MS, colors, radius } from '../src/theme';
import { describeEvent, sortHand } from '../src/utils/cardText';
import { tapFeedback, warnFeedback } from '../src/utils/haptics';

const TAP_LOCK_MS = 350; // ignores a second tap that arrives right after the first
const ROUND_END_DELAY_MS = 1200; // let the player see the final move before the summary

/** The table: opponents on top, piles in the middle, the player's hand at the bottom. */
export default function GameScreen() {
  const router = useRouter();
  const { game, settings, act } = useGame();
  const { width } = useWindowDimensions();
  const [jackCard, setJackCard] = useState(null); // Jack waiting for a suit choice
  const [paused, setPaused] = useState(false);
  const tapLocked = useRef(false);

  const playing = game?.phase === 'playing';
  const current = game ? game.players[game.current] : null;
  const humanTurn = playing && current.isHuman && !paused;
  const botTurnNow = playing && !current.isHuman && !paused;

  // No game (e.g. after Quit) -> go home. Round finished -> show the summary after a short pause.
  useEffect(() => {
    if (!game) {
      router.replace('/');
      return undefined;
    }
    if (game.phase !== 'playing') {
      const timer = setTimeout(() => router.replace('/round-summary'), ROUND_END_DELAY_MS);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [game, router]);

  // THE BOT LOOP: whenever it is a computer's turn, wait ~700 ms, then dispatch one bot move.
  // Because `game` is a dependency, each move re-runs this effect for the next player.
  useEffect(() => {
    if (!botTurnNow) return undefined;
    const timer = setTimeout(() => act('bot'), BOT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [botTurnNow, game, act]);

  // Android back button opens the pause menu instead of leaving the game.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setPaused(true);
      return true;
    });
    return () => sub.remove();
  }, []);

  const playableIds = useMemo(
    () => new Set(humanTurn ? getPlayableForCurrent(game).map((c) => c.id) : []),
    [game, humanTurn],
  );

  if (!game) return <SafeAreaView style={styles.safe} />;

  const me = game.players[0];
  const top = getTopCard(game);
  const opponents = game.players.slice(1);
  const perRow = Math.min(opponents.length, 3);
  const seatWidth = Math.floor((width - 24 - (perRow - 1) * 8) / perRow);
  const cardWidth = Math.max(52, Math.min(76, Math.floor(width / 6)));

  /** Runs `fn` only on the human's turn and only once per quick double tap. */
  const guarded = (fn) => {
    if (!humanTurn || tapLocked.current) return;
    tapLocked.current = true;
    setTimeout(() => {
      tapLocked.current = false;
    }, TAP_LOCK_MS);
    fn();
  };

  const onCardPress = (card) => {
    if (!humanTurn) return;
    if (!playableIds.has(card.id)) {
      warnFeedback(); // tapped a card that cannot be played
      return;
    }
    if (card.rank === 'J') {
      setJackCard(card); // ask for a suit first
      return;
    }
    guarded(() => {
      tapFeedback();
      act('play', { cardId: card.id });
    });
  };

  const onPickSuit = (suit) => {
    const card = jackCard;
    setJackCard(null);
    guarded(() => {
      tapFeedback();
      act('play', { cardId: card.id, suit });
    });
  };

  const onAccept = () =>
    guarded(() => {
      warnFeedback();
      act('accept');
    });

  const onDrawPile = () => {
    if (!humanTurn) return;
    if (game.penalty) {
      onAccept(); // tapping the pile while a penalty is pending takes the penalty
      return;
    }
    guarded(() => {
      tapFeedback();
      act('draw');
    });
  };

  const restart = () => {
    setPaused(false);
    act('start', { settings });
  };
  const quit = () => {
    setPaused(false);
    act('quit');
  };

  const status = humanTurn
    ? 'Your turn'
    : playing
      ? `${current.name} is thinking…`
      : game.roundWinner === 0
        ? 'You won the round!'
        : `${game.players[game.roundWinner].name} won the round`;

  return (
    <ScreenBackground>
      {/* Top bar */}
      <View style={styles.topBar}>
        <View style={styles.roundChip}>
          <View style={styles.roundDot} />
          <Text style={styles.round}>Round {game.round}</Text>
        </View>
        <Pressable
          onPress={() => setPaused(true)}
          accessibilityRole="button"
          accessibilityLabel="Pause menu"
          style={styles.pauseBtn}
        >
          <Text style={styles.pauseText}>II</Text>
        </Pressable>
      </View>

      {/* Opponents */}
      <View style={styles.seats}>
        {opponents.map((p) => (
          <OpponentSeat key={p.id} player={p} isCurrent={playing && game.current === p.id} width={seatWidth} />
        ))}
      </View>

      {/* Piles */}
      <View style={styles.table}>
        {/* The "mat": a soft rounded panel with a thin gold edge that holds both piles */}
        <View style={styles.mat}>
          <DrawPile count={game.drawPile.length} width={cardWidth} onPress={onDrawPile} />
          <View style={styles.pile}>
            {/* key={top.id}: every newly played card is a NEW element, so it springs in */}
            <Animated.View key={top.id} entering={ZoomIn.springify().damping(14).duration(350)}>
              <PlayingCard card={top} width={cardWidth} />
            </Animated.View>
            <Text style={styles.pileLabel}>Discard</Text>
          </View>
        </View>
      </View>

      {/* Info area: suit chip, penalty banner, status */}
      <View style={styles.info}>
        {game.demandedSuit && (
          <View style={styles.suitChip} accessibilityLabel={`Suit to play: ${SUIT_NAMES[game.demandedSuit]}`}>
            <Text
              style={[
                styles.suitChipText,
                { color: game.demandedSuit === 'H' || game.demandedSuit === 'D' ? '#E0685B' : colors.text },
              ]}
            >
              Play {SUIT_SYMBOLS[game.demandedSuit]} {SUIT_NAMES[game.demandedSuit]}
            </Text>
          </View>
        )}
        {game.penalty && playing && (
          <PenaltyBanner penalty={game.penalty} humanTurn={humanTurn} onAccept={onAccept} />
        )}
        <View style={[styles.statusPill, humanTurn && styles.statusPillActive]}>
          <Text style={[styles.status, humanTurn && styles.statusActive]}>{status}</Text>
        </View>
        <Text style={styles.event}>{describeEvent(game.lastEvent, game.players)}</Text>
      </View>

      {/* My hand */}
      <View style={styles.handArea}>
        <Text style={styles.handLabel}>
          {me.name} · {me.hand.length} cards · {me.total} pts
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hand}>
          {sortHand(me.hand).map((card, i) => (
            // key={card.id}: only cards that are NEW (dealt or drawn) run the entering animation.
            // The small stagger makes the first deal look like cards being dealt one by one.
            <Animated.View
              key={card.id}
              entering={FadeInDown.delay(Math.min(i, 8) * 45).springify().damping(15)}
              style={{ marginLeft: i === 0 ? 0 : -Math.round(cardWidth * 0.3) }}
            >
              <PlayingCard
                card={card}
                width={cardWidth}
                playable={humanTurn && playableIds.has(card.id)}
                dimmed={humanTurn && !playableIds.has(card.id)}
                onPress={() => onCardPress(card)}
              />
            </Animated.View>
          ))}
        </ScrollView>
      </View>

      <SuitPicker visible={jackCard !== null} onPick={onPickSuit} onCancel={() => setJackCard(null)} />
      <PauseMenu visible={paused} onResume={() => setPaused(false)} onRestart={restart} onQuit={quit} />
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 4 },
  roundChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(23, 28, 38, 0.88)',
    borderWidth: 1,
    borderColor: colors.goldLine,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  roundDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.gold, marginRight: 8 },
  round: { color: colors.text, fontSize: 13, letterSpacing: 1.5, textTransform: 'uppercase', fontWeight: '700' },
  pauseBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(23, 28, 38, 0.88)',
    borderWidth: 1,
    borderColor: colors.goldLine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pauseText: { color: colors.gold, fontWeight: '800' },
  seats: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, paddingHorizontal: 12, paddingTop: 10 },
  table: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 120 },
  mat: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
    paddingVertical: 22,
    paddingHorizontal: 30,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: colors.goldLine,
    backgroundColor: 'rgba(255, 255, 255, 0.035)',
  },
  pile: { alignItems: 'center' },
  pileLabel: { color: colors.textMuted, fontSize: 12, marginTop: 6, letterSpacing: 0.5 },
  info: { paddingHorizontal: 16, gap: 8, alignItems: 'stretch', minHeight: 72, justifyContent: 'flex-end' },
  suitChip: {
    alignSelf: 'center',
    backgroundColor: colors.surfaceHigh,
    borderColor: colors.gold,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  suitChipText: { fontWeight: '700', fontSize: 14 },
  statusPill: {
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(23, 28, 38, 0.7)',
  },
  statusPillActive: { borderColor: colors.gold, backgroundColor: colors.goldSoft },
  status: { color: colors.textMuted, textAlign: 'center', fontSize: 15, fontWeight: '600' },
  statusActive: { color: colors.goldLight },
  event: { color: colors.textMuted, textAlign: 'center', fontSize: 12, minHeight: 16 },
  handArea: {
    paddingTop: 12,
    paddingBottom: 8,
    marginTop: 8,
    backgroundColor: 'rgba(23, 28, 38, 0.92)',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderTopWidth: 1,
    borderColor: colors.goldLine,
  },
  handLabel: { color: colors.text, fontSize: 13, paddingHorizontal: 20, marginBottom: 2, fontWeight: '600' },
  hand: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 6 },
});
