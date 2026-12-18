import { useState } from 'react';
import { Box, Button, Paper, Typography, useMediaQuery } from '@mui/material';
import { Refresh } from '@mui/icons-material';

const WORDS = [
  'ARBOL', 'CEIBO', 'FAUNA', 'FLORA', 'FRUTA', 'FRUTO', 'GUALA',
  'HOJAS', 'HUEVO', 'LOROS', 'MONOS', 'NUBES', 'POLEN', 'RAMAS',
  'RANAS', 'ROCAS', 'SAVIA', 'SUELO', 'TALLO', 'TIGRE',
];
const MAX_ATTEMPTS = 6;
const KEYBOARD_ROWS = ['QWERTYUIOP', 'ASDFGHJKLÑ', 'ZXCVBNM'];
const LETTER_STATES = {
  correct: { background: '#2e7d32', color: '#fff' },
  present: { background: '#edb928', color: '#fff' },
  absent: { background: '#78909c', color: '#fff' },
  empty: { background: '#fff', color: '#263238' },
};

const getRandomWord = (previousWord) => {
  const options = WORDS.filter((word) => word !== previousWord);
  return options[Math.floor(Math.random() * options.length)];
};

const getGuessStates = (guess, answer) => {
  const states = Array(guess.length).fill('absent');
  const remainingLetters = answer.split('');

  guess.split('').forEach((letter, index) => {
    if (letter === answer[index]) {
      states[index] = 'correct';
      remainingLetters[index] = null;
    }
  });

  guess.split('').forEach((letter, index) => {
    if (states[index] === 'correct') return;

    const matchingIndex = remainingLetters.indexOf(letter);
    if (matchingIndex !== -1) {
      states[index] = 'present';
      remainingLetters[matchingIndex] = null;
    }
  });

  return states;
};

export default function ForestWordleGame() {
  const compactLayout = useMediaQuery('(max-height: 800px)');
  const veryCompactLayout = useMediaQuery('(max-height: 740px)');
  const tinyScreenLayout = useMediaQuery('(max-height: 700px)');
  const [answer, setAnswer] = useState(getRandomWord);
  const [guesses, setGuesses] = useState([]);
  const [currentGuess, setCurrentGuess] = useState('');
  const [gameStatus, setGameStatus] = useState('playing');
  const [message, setMessage] = useState('');

  const resetGame = () => {
    setAnswer(getRandomWord(answer));
    setGuesses([]);
    setCurrentGuess('');
    setGameStatus('playing');
    setMessage('');
  };

  const submitGuess = () => {
    if (gameStatus !== 'playing') return;
    if (currentGuess.length !== 5) {
      setMessage('La palabra debe tener 5 letras.');
      return;
    }

    const nextGuesses = [...guesses, currentGuess];
    setGuesses(nextGuesses);
    setCurrentGuess('');
    setMessage('');

    if (currentGuess === answer) {
      setGameStatus('won');
      setMessage('¡Lo lograste! Encontraste la palabra del bosque.');
    } else if (nextGuesses.length === MAX_ATTEMPTS) {
      setGameStatus('lost');
      setMessage(`¡Buen intento! La palabra era ${answer}.`);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      if (event.target instanceof HTMLButtonElement) return;
      event.preventDefault();
      submitGuess();
      return;
    }
    if (event.key === 'Backspace') {
      event.preventDefault();
      setCurrentGuess((guess) => guess.slice(0, -1));
      setMessage('');
      return;
    }
    if (/^[a-zA-ZñÑ]$/.test(event.key) && currentGuess.length < 5) {
      setCurrentGuess((guess) => `${guess}${event.key.toLocaleUpperCase('es')}`);
      setMessage('');
    }
  };

  const addLetter = (letter) => {
    if (gameStatus === 'playing' && currentGuess.length < 5) {
      setCurrentGuess((guess) => `${guess}${letter}`);
      setMessage('');
    }
  };

  const letterStates = {};
  guesses.forEach((guess) => {
    const states = getGuessStates(guess, answer);
    guess.split('').forEach((letter, index) => {
      const state = states[index];
      const priority = { absent: 1, present: 2, correct: 3 };
      if (!letterStates[letter] || priority[state] > priority[letterStates[letter]]) {
        letterStates[letter] = state;
      }
    });
  });

  const rows = Array.from({ length: MAX_ATTEMPTS }, (_, rowIndex) => {
    const guess = guesses[rowIndex] || (rowIndex === guesses.length ? currentGuess : '');
    const states = guesses[rowIndex] ? getGuessStates(guess, answer) : [];

    return (
      <Box
        key={rowIndex}
        role="group"
        aria-label={`Intento ${rowIndex + 1}`}
        sx={{
          display: 'flex',
          justifyContent: 'center',
          gap: compactLayout ? 0.5 : 1,
          mb: tinyScreenLayout ? 0.125 : veryCompactLayout ? 0.25 : compactLayout ? 0.5 : 1,
        }}
      >
        {Array.from({ length: 5 }, (_, letterIndex) => {
          const letter = guess[letterIndex] || '';
          const state = states[letterIndex] || 'empty';
          return (
            <Box
              key={letterIndex}
              aria-label={letter ? `${letter}, ${state}` : 'Casilla vacía'}
              sx={{
                ...LETTER_STATES[state],
                width: tinyScreenLayout ? 34 : veryCompactLayout ? 36 : compactLayout ? 40 : { xs: 44, sm: 52 },
                height: tinyScreenLayout ? 34 : veryCompactLayout ? 36 : compactLayout ? 40 : { xs: 44, sm: 52 },
                border: `2px solid ${state === 'empty' ? '#b0bec5' : 'transparent'}`,
                borderRadius: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: tinyScreenLayout ? '1.15rem' : veryCompactLayout ? '1.25rem' : '1.5rem',
                fontWeight: 800,
                textTransform: 'uppercase',
              }}
            >
              {letter}
            </Box>
          );
        })}
      </Box>
    );
  });

  return (
    <Box sx={{ maxWidth: 560, mx: 'auto', p: compactLayout ? 0 : { xs: 1, sm: 2 } }}>
      <Paper
        elevation={4}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        sx={{
          p: tinyScreenLayout ? 0.75 : veryCompactLayout ? 1.25 : compactLayout ? 2 : { xs: 2, sm: 4 },
          borderRadius: 4,
          background: 'linear-gradient(135deg, #ffffff 0%, #f1f8e9 100%)',
          textAlign: 'center',
          outlineColor: 'success.main',
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: compactLayout ? 0.5 : 1 }}>
          <Typography
            variant="h5"
            color="success.dark"
            fontWeight="bold"
            sx={compactLayout ? { fontSize: '1.25rem', lineHeight: 1.2 } : undefined}
          >
            🌿 Wordle del Bosque
          </Typography>
          <Button
            onClick={resetGame}
            color="success"
            aria-label="Empezar una partida nueva"
            title="Partida nueva"
            sx={{ minWidth: veryCompactLayout ? 32 : 40, width: veryCompactLayout ? 32 : 40, height: veryCompactLayout ? 32 : 40 }}
          >
            <Refresh />
          </Button>
        </Box>

        <Typography
          color="text.secondary"
          sx={{
            mb: tinyScreenLayout ? 0.5 : veryCompactLayout ? 0.75 : compactLayout ? 1.5 : 3,
            ...(compactLayout && { fontSize: '0.85rem', lineHeight: 1.35 }),
          }}
        >
          Palabra de 5 letras del bosque de La Prosperina. Tienes 6 intentos; usa el teclado o escribe.
        </Typography>

        <Box aria-label="Tablero de intentos" sx={{ mb: tinyScreenLayout ? 0.25 : veryCompactLayout ? 0.5 : compactLayout ? 1 : 3 }}>
          {rows}
        </Box>

        <Box
          role="status"
          aria-live="polite"
          sx={{
            minHeight: tinyScreenLayout ? 16 : veryCompactLayout ? 18 : compactLayout ? 24 : 28,
            mb: tinyScreenLayout ? 0.25 : veryCompactLayout ? 0.5 : compactLayout ? 1 : 2,
          }}
        >
          <Typography
            color={gameStatus === 'lost' ? 'error.main' : gameStatus === 'won' ? 'success.dark' : 'text.secondary'}
            fontWeight={gameStatus !== 'playing' || message ? 'bold' : 'normal'}
            sx={compactLayout ? { fontSize: '0.875rem' } : undefined}
          >
            {message || `${MAX_ATTEMPTS - guesses.length} intentos disponibles`}
          </Typography>
        </Box>

        <Box sx={{ display: 'grid', gap: compactLayout ? 0.5 : 0.75, maxWidth: 460, mx: 'auto' }}>
          {KEYBOARD_ROWS.map((row) => (
            <Box key={row} sx={{ display: 'flex', justifyContent: 'center', gap: compactLayout ? 0.4 : { xs: 0.4, sm: 0.6 } }}>
              {row.split('').map((letter) => {
                const state = letterStates[letter] || 'empty';
                return (
                  <Button
                    key={letter}
                    onClick={() => addLetter(letter)}
                    disabled={gameStatus !== 'playing'}
                    aria-label={`Letra ${letter}`}
                    sx={{
                      ...LETTER_STATES[state],
                      minWidth: compactLayout ? { xs: 26, sm: 32 } : { xs: 27, sm: 36 },
                      height: tinyScreenLayout ? 32 : veryCompactLayout ? 34 : compactLayout ? 40 : { xs: 42, sm: 48 },
                      px: compactLayout ? { xs: 0.25, sm: 0.75 } : { xs: 0.5, sm: 1 },
                      borderRadius: 1,
                      fontWeight: 800,
                      '&:hover': { filter: 'brightness(0.94)', ...LETTER_STATES[state] },
                    }}
                  >
                    {letter}
                  </Button>
                );
              })}
            </Box>
          ))}
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mt: compactLayout ? 0.25 : 0.5 }}>
            <Button
              variant="contained"
              color="success"
              onClick={submitGuess}
              disabled={gameStatus !== 'playing'}
              size={compactLayout ? 'small' : 'medium'}
              sx={{ fontWeight: 'bold', minHeight: compactLayout ? 34 : undefined }}
            >
              Enter
            </Button>
            <Button
              variant="outlined"
              color="success"
              onClick={() => {
                setCurrentGuess((guess) => guess.slice(0, -1));
                setMessage('');
              }}
              disabled={gameStatus !== 'playing'}
              size={compactLayout ? 'small' : 'medium'}
              sx={{ minHeight: compactLayout ? 34 : undefined }}
            >
              Borrar
            </Button>
          </Box>
        </Box>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: compactLayout ? 0.75 : 1,
            mt: tinyScreenLayout ? 0.25 : veryCompactLayout ? 0.5 : compactLayout ? 1 : 3,
          }}
        >
          {[
            ['#2e7d32', 'Letra correcta'],
            ['#edb928', 'Está en la palabra'],
            ['#78909c', 'No está en la palabra'],
          ].map(([color, label]) => (
            <Box key={label} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Box aria-hidden="true" sx={{ width: 14, height: 14, bgcolor: color, borderRadius: 0.5 }} />
              <Typography variant="caption" color="text.secondary" sx={compactLayout ? { fontSize: '0.68rem' } : undefined}>{label}</Typography>
            </Box>
          ))}
        </Box>
      </Paper>
    </Box>
  );
}
