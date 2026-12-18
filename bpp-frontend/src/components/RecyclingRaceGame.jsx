import { useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  LinearProgress,
  Paper,
  Typography,
  useMediaQuery
} from '@mui/material';
import { Refresh, Timer, Favorite, EmojiEvents } from '@mui/icons-material';
import ScoreModal from './ScoreModal';

const ARENA_HEIGHT = 430;
const GAME_DURATION = 60;

const WASTE_ITEMS = [
  { name: 'Botella', emoji: '🧴', type: 'reciclable' },
  { name: 'Lata', emoji: '🥫', type: 'reciclable' },
  { name: 'Periódico', emoji: '📰', type: 'reciclable' },
  { name: 'Cáscara', emoji: '🍌', type: 'organico' },
  { name: 'Hoja', emoji: '🍃', type: 'organico' },
  { name: 'Manzana', emoji: '🍎', type: 'organico' },
  { name: 'Batería', emoji: '🔋', type: 'especial' },
  { name: 'Medicamento', emoji: '💊', type: 'especial' },
  { name: 'Bombillo', emoji: '💡', type: 'especial' }
];

const BINS = [
  { id: 'reciclable', label: 'Reciclable', emoji: '♻️', color: '#1565c0', bg: '#e3f2fd' },
  { id: 'organico', label: 'Orgánico', emoji: '🌱', color: '#2e7d32', bg: '#e8f5e9' },
  { id: 'especial', label: 'Especial', emoji: '⚠️', color: '#c62828', bg: '#ffebee' }
];

const shuffle = (items) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

export default function RecyclingRaceGame() {
  const compactLayout = useMediaQuery('(max-height: 800px)');
  const veryCompactLayout = useMediaQuery('(max-height: 740px)');
  const arenaHeight = compactLayout ? 270 : ARENA_HEIGHT;
  const arenaRef = useRef(null);
  const binRefs = useRef({});
  const statusRef = useRef('playing');
  const itemsRef = useRef([]);
  const livesRef = useRef(5);
  const nextId = useRef(1);
  const spawnQueue = useRef(shuffle(WASTE_ITEMS));

  const [items, setItems] = useState([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lives, setLives] = useState(5);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [status, setStatus] = useState('playing');
  const [feedback, setFeedback] = useState('¡Arrastra cada residuo al contenedor correcto!');
  const [showScore, setShowScore] = useState(false);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const finishGame = (finalStatus) => {
    statusRef.current = finalStatus;
    setStatus(finalStatus);
  };

  const updateItems = (update) => {
    const nextItems = update(itemsRef.current);
    itemsRef.current = nextItems;
    setItems(nextItems);
  };

  const loseLives = (count = 1) => {
    const nextLives = Math.max(0, livesRef.current - count);
    livesRef.current = nextLives;
    setLives(nextLives);
    if (nextLives === 0) finishGame('lost');
  };

  const spawnItem = () => {
    if (statusRef.current !== 'playing') return;
    if (!spawnQueue.current.length) spawnQueue.current = shuffle(WASTE_ITEMS);
    const template = spawnQueue.current.shift();
    updateItems((current) => [
      ...current,
      {
        ...template,
        id: nextId.current++,
        x: 8 + Math.random() * 84,
        y: 4,
        dragging: false
      }
    ]);
  };

  const resetGame = () => {
    nextId.current = 1;
    spawnQueue.current = shuffle(WASTE_ITEMS);
    itemsRef.current = [];
    setItems([]);
    setScore(0);
    setCombo(0);
    livesRef.current = 5;
    setLives(5);
    setTimeLeft(GAME_DURATION);
    setFeedback('¡Arrastra cada residuo al contenedor correcto!');
    setShowScore(false);
    statusRef.current = 'playing';
    setStatus('playing');
  };

  useEffect(() => {
    const countdown = window.setInterval(() => {
      setTimeLeft((current) => {
        if (statusRef.current !== 'playing') return current;
        if (current <= 1) {
          finishGame('won');
          setShowScore(true);
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    const spawnTimer = window.setInterval(spawnItem, 1100);
    spawnItem();

    return () => {
      window.clearInterval(countdown);
      window.clearInterval(spawnTimer);
    };
  }, []);

  useEffect(() => {
    if (status !== 'playing') return undefined;

    const motion = window.setInterval(() => {
      let missedCount = 0;
      const remaining = [];

      itemsRef.current.forEach((item) => {
        if (item.dragging) {
          remaining.push(item);
          return;
        }
        const speed = 1 + (GAME_DURATION - timeLeft) * 0.01;
        const nextItem = { ...item, y: item.y + speed };
        if (nextItem.y >= 82) {
          missedCount += 1;
        } else {
          remaining.push(nextItem);
        }
      });

      updateItems(() => remaining);
      if (missedCount) {
        setCombo(0);
        loseLives(missedCount);
        setFeedback(missedCount > 1 ? '¡Varios residuos llegaron al suelo!' : '¡Ese residuo llegó al suelo!');
      }
    }, 50);

    return () => window.clearInterval(motion);
  }, [status, timeLeft]);

  const handlePointerDown = (event, itemId) => {
    if (statusRef.current !== 'playing') return;
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    updateItems((current) => current.map((item) =>
      item.id === itemId ? { ...item, dragging: true } : item
    ));
  };

  const handlePointerMove = (event, itemId) => {
    if (!arenaRef.current) return;
    const rect = arenaRef.current.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    updateItems((current) => current.map((item) =>
      item.id === itemId
        ? { ...item, x: Math.max(4, Math.min(96, x)), y: Math.max(3, Math.min(92, y)) }
        : item
    ));
  };

  const handlePointerUp = (event, item) => {
    const hitBin = BINS.find((bin) => {
      const rect = binRefs.current[bin.id]?.getBoundingClientRect();
      return rect &&
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
    });

    if (!hitBin) {
      updateItems((current) => current.map((currentItem) =>
        currentItem.id === item.id ? { ...currentItem, dragging: false } : currentItem
      ));
      setFeedback('Sigue intentándolo: acerca el residuo a un contenedor.');
      return;
    }

    updateItems((current) => current.filter((currentItem) => currentItem.id !== item.id));
    if (hitBin.id === item.type) {
      setCombo((current) => current + 1);
      setScore((current) => current + 100 + combo * 20);
      setFeedback(`¡Excelente! ${item.name} va al contenedor ${hitBin.label.toLowerCase()}.`);
    } else {
      setCombo(0);
      loseLives();
      setFeedback(`Ese residuo no es ${hitBin.label.toLowerCase()}. ¡Inténtalo mejor!`);
    }
  };

  const progress = (timeLeft / GAME_DURATION) * 100;

  return (
    <Box sx={{ maxWidth: 980, mx: 'auto', px: { xs: 0, sm: 1 } }}>
      <Paper
        elevation={4}
        sx={{
          p: veryCompactLayout ? 1 : compactLayout ? 1.5 : { xs: 1.5, sm: 3 },
          borderRadius: 4,
          overflow: 'hidden',
          background: 'linear-gradient(145deg, #f7fee7 0%, #ecfeff 100%)'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: compactLayout ? 0.5 : 1, mb: compactLayout ? 0.5 : 1 }}>
          <Typography
            variant="h5"
            fontWeight="bold"
            color="success.dark"
            sx={compactLayout ? { fontSize: veryCompactLayout ? '1.1rem' : '1.2rem', lineHeight: 1.2 } : undefined}
          >
            ♻️ Carrera de reciclaje
          </Typography>
          <Chip
            size={compactLayout ? 'small' : 'medium'}
            icon={<EmojiEvents />}
            label={`${score} pts`}
            color="warning"
            sx={{ fontWeight: 'bold' }}
          />
        </Box>

        <Box sx={{ display: 'flex', gap: compactLayout ? 0.75 : 2, alignItems: 'center', mb: compactLayout ? 0.5 : 1 }}>
          <Chip size={compactLayout ? 'small' : 'medium'} icon={<Timer />} label={`${timeLeft}s`} color={timeLeft <= 10 ? 'error' : 'success'} />
          <Chip size={compactLayout ? 'small' : 'medium'} icon={<Favorite />} label={`${lives} vidas`} color={lives === 1 ? 'error' : 'success'} />
          {combo > 1 && <Chip size={compactLayout ? 'small' : 'medium'} label={`Racha x${combo}`} color="primary" />}
        </Box>
        <LinearProgress
          variant="determinate"
          value={progress}
          sx={{
            height: compactLayout ? 6 : 8,
            borderRadius: 5,
            mb: compactLayout ? 0.5 : 1,
            '& .MuiLinearProgress-bar': { transition: 'none' }
          }}
        />
        <Typography
          align="center"
          sx={{
            minHeight: veryCompactLayout ? 18 : compactLayout ? 20 : 24,
            mb: compactLayout ? 0.5 : 1,
            fontWeight: 600,
            color: 'text.secondary',
            ...(compactLayout && { fontSize: veryCompactLayout ? '0.75rem' : '0.8rem', lineHeight: 1.25 })
          }}
        >
          {feedback}
        </Typography>

        <Box
          ref={arenaRef}
          sx={{
            position: 'relative',
            height: arenaHeight,
            borderRadius: 3,
            border: compactLayout ? '2px solid #65a30d' : '3px solid #65a30d',
            background: 'linear-gradient(#bae6fd 0 28%, #dcfce7 28% 82%, #a3a380 82%)',
            overflow: 'hidden',
            touchAction: 'none'
          }}
        >
          <Typography
            aria-hidden="true"
            sx={{
              position: 'absolute',
              right: compactLayout ? 8 : 12,
              top: compactLayout ? 10 : 20,
              fontSize: compactLayout ? 38 : 58,
              opacity: 0.75
            }}
          >
            🌳
          </Typography>
          {items.map((item) => (
            <Box
              key={item.id}
              onPointerDown={(event) => handlePointerDown(event, item.id)}
              onPointerMove={(event) => item.dragging && handlePointerMove(event, item.id)}
              onPointerUp={(event) => handlePointerUp(event, item)}
              sx={{
                position: 'absolute',
                left: `${item.x}%`,
                top: `${item.y}%`,
                transform: 'translate(-50%, -50%)',
                width: veryCompactLayout ? { xs: 36, sm: 40 } : compactLayout ? { xs: 42, sm: 46 } : { xs: 58, sm: 68 },
                height: veryCompactLayout ? { xs: 36, sm: 40 } : compactLayout ? { xs: 42, sm: 46 } : { xs: 58, sm: 68 },
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                bgcolor: 'white',
                border: item.dragging ? '4px solid #facc15' : '2px solid #92400e',
                boxShadow: '0 5px 12px rgba(0,0,0,.22)',
                fontSize: veryCompactLayout ? { xs: 22, sm: 24 } : compactLayout ? { xs: 24, sm: 26 } : { xs: 28, sm: 34 },
                cursor: item.dragging ? 'grabbing' : 'grab',
                zIndex: item.dragging ? 20 : 5,
                userSelect: 'none'
              }}
              role="button"
              aria-label={`Arrastrar ${item.name}`}
              title={item.name}
            >
              {item.emoji}
            </Box>
          ))}
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: compactLayout ? 0.75 : { xs: 1, sm: 2 },
            mt: compactLayout ? 0.75 : 1.5
          }}
        >
          {BINS.map((bin) => (
            <Paper
              key={bin.id}
              ref={(element) => { binRefs.current[bin.id] = element; }}
              elevation={3}
              sx={{
                minHeight: veryCompactLayout ? 62 : compactLayout ? 76 : { xs: 108, sm: 125 },
                borderRadius: 3,
                bgcolor: bin.bg,
                borderTop: `${compactLayout ? 8 : 12}px solid ${bin.color}`,
                borderLeft: `3px solid ${bin.color}`,
                borderRight: `3px solid ${bin.color}`,
                borderBottom: `${compactLayout ? 4 : 8}px solid ${bin.color}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                px: 0.5
              }}
            >
              <Typography sx={{ fontSize: veryCompactLayout ? 24 : compactLayout ? 28 : { xs: 30, sm: 42 }, lineHeight: 1.1 }}>{bin.emoji}</Typography>
              <Typography fontWeight="bold" color={bin.color} sx={{ fontSize: compactLayout ? { xs: 11, sm: 13 } : { xs: 12, sm: 16 } }}>
                {bin.label}
              </Typography>
            </Paper>
          ))}
        </Box>

        {status === 'lost' && (
          <Box sx={{ textAlign: 'center', mt: compactLayout ? 1 : 2 }}>
            <Typography variant="h6" fontWeight="bold" color="error.main" gutterBottom>
              La carrera terminó
            </Typography>
            <Button variant="contained" color="success" startIcon={<Refresh />} onClick={resetGame}>
              Jugar otra vez
            </Button>
          </Box>
        )}

        <ScoreModal
          open={showScore}
          score={score}
          gameId="recycling"
          onClose={() => setShowScore(false)}
        />
      </Paper>
    </Box>
  );
}
