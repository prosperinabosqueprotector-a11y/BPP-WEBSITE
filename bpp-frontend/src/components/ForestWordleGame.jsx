import { useState } from 'react';
import { Box, Button, Paper, Typography } from '@mui/material';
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
        sx={{ display: 'flex', justifyContent: 'center', gap: 1, mb: 1 }}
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
                width: { xs: 48, sm: 56 },
                height: { xs: 48, sm: 56 },
                border: `2px solid ${state === 'empty' ? '#b0bec5' : 'transparent'}`,
                borderRadius: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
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
    <Box sx={{ maxWidth: 560, mx: 'auto', p: { xs: 1, sm: 2 } }}>
      <Paper
        elevation={4}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        sx={{
          p: { xs: 2, sm: 4 },
          borderRadius: 4,
          background: 'linear-gradient(135deg, #ffffff 0%, #f1f8e9 100%)',
          textAlign: 'center',
          outlineColor: 'success.main',
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="h5" color="success.dark" fontWeight="bold">
            🌿 Wordle del Bosque
          </Typography>
          <Button
            onClick={resetGame}
            color="success"
            aria-label="Empezar una partida nueva"
            title="Partida nueva"
            sx={{ minWidth: 44 }}
          >
            <Refresh />
          </Button>
        </Box>

        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Adivina una palabra de 5 letras inspirada en la flora, fauna y actividades del Bosque Protector La Prosperina.
          Tienes 6 intentos. Usa el teclado o escribe en tu teclado físico.
        </Typography>

        <Box aria-label="Tablero de intentos" sx={{ mb: 3 }}>
          {rows}
        </Box>

        <Box role="status" aria-live="polite" sx={{ minHeight: 28, mb: 2 }}>
          <Typography
            color={gameStatus === 'lost' ? 'error.main' : gameStatus === 'won' ? 'success.dark' : 'text.secondary'}
            fontWeight={gameStatus !== 'playing' || message ? 'bold' : 'normal'}
          >
            {message || `${MAX_ATTEMPTS - guesses.length} intentos disponibles`}
          </Typography>
        </Box>

        <Box sx={{ display: 'grid', gap: 0.75, maxWidth: 460, mx: 'auto' }}>
          {KEYBOARD_ROWS.map((row) => (
            <Box key={row} sx={{ display: 'flex', justifyContent: 'center', gap: { xs: 0.4, sm: 0.6 } }}>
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
                      minWidth: { xs: 27, sm: 36 },
                      height: { xs: 42, sm: 48 },
                      px: { xs: 0.5, sm: 1 },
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
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mt: 0.5 }}>
            <Button
              variant="contained"
              color="success"
              onClick={submitGuess}
              disabled={gameStatus !== 'playing'}
              sx={{ fontWeight: 'bold' }}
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
            >
              Borrar
            </Button>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 1, mt: 3 }}>
          {[
            ['#2e7d32', 'Letra correcta'],
            ['#edb928', 'Está en la palabra'],
            ['#78909c', 'No está en la palabra'],
          ].map(([color, label]) => (
            <Box key={label} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Box aria-hidden="true" sx={{ width: 14, height: 14, bgcolor: color, borderRadius: 0.5 }} />
              <Typography variant="caption" color="text.secondary">{label}</Typography>
            </Box>
          ))}
        </Box>
      </Paper>
    </Box>
  );
}
