const CROSSWORD_ENTRIES = [
  { word: 'ACACIA', clue: 'Árbol mencionado en las actividades del bosque.' },
  { word: 'ARBOL', clue: 'Tiene raíces, tronco y hojas.' },
  { word: 'BEJUCO', clue: 'Planta trepadora del bosque seco.' },
  { word: 'CACTUS', clue: 'Planta adaptada a los lugares secos.' },
  { word: 'CEIBO', clue: 'Árbol emblemático de la región, con flores rojas.' },
  { word: 'FAUNA', clue: 'Conjunto de animales de una región.' },
  { word: 'FLORA', clue: 'Conjunto de plantas de una región.' },
  { word: 'FRUTA', clue: 'Parte comestible de algunas plantas.' },
  { word: 'GUALA', clue: 'Ave de cabeza roja nombrada en el material de fauna.' },
  { word: 'GUAYACAN', clue: 'Árbol conocido por sus flores amarillas.' },
  { word: 'HOJAS', clue: 'Partes del árbol que reciben la luz.' },
  { word: 'HUEVO', clue: 'Lo ponen las aves antes de que nazca su cría.' },
  { word: 'MUYUYO', clue: 'Arbusto nativo nombrado en la sopa de letras.' },
  { word: 'PALOSANTO', clue: 'Árbol cuya madera se usa para incienso.' },
  { word: 'POLEN', clue: 'Polvo de las flores que ayuda a las plantas a reproducirse.' },
  { word: 'RANAS', clue: 'Anfibios que aparecen en el banco de palabras del proyecto.' },
  { word: 'SAVIA', clue: 'Líquido que recorre y nutre a las plantas.' },
  { word: 'TALLO', clue: 'Sostiene las hojas y las flores.' },
  { word: 'TIGRE', clue: 'Felino rayado que aparece en el crucigrama del proyecto.' },
];

const BOOKLET_WORDS = ['HUEVO', 'ACACIA', 'CEIBO', 'GUAYACAN', 'AMARILLO', 'PALOSANTO'];
const DIRECTIONS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],             [0, 1],
  [1, -1],  [1, 0],   [1, 1],
];

export const FOREST_WORD_SETS = [
  ['AIRE', 'SOL', 'AVE', 'MONO', 'BOSQUE', 'ARBOL', 'RAIZ', 'SEMILLA'],
  ['RAICES', 'SEMILLAS', 'ESPINAS', 'INSECTO', 'MARIPOSA', 'LLUVIA', 'TIERRA', 'ROCAS'],
  ['MUYUYO', 'CACTUS', 'ESPINO', 'BEJUCO', 'HIERBAS', 'TRONCOS', 'PERICOS', 'GAVILAN'],
  ['BUHO', 'ARDILLA', 'RANAS', 'INSECTOS', 'AIRE', 'SOL', 'BOSQUE', 'TIERRA'],
  ['ACACIA', 'CEIBO', 'ARBOL', 'GUALA', 'POLEN', 'FRUTA', 'HOJAS', 'SAVIA'],
  ['TALLO', 'RANAS', 'TIGRE', 'LOROS', 'MONOS', 'SUELO', 'ROCAS', 'FAUNA'],
  ['FAUNA', 'FLORA', 'HOJAS', 'RAMAS', 'CEIBO', 'POLEN', 'HUEVO', 'GUALA'],
];

const shuffle = (items) => {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
};

const isValidCrosswordPlacement = (word, direction, row, column, grid, size) => {
  const isHorizontal = direction === 'horizontal';
  const rowStep = isHorizontal ? 0 : 1;
  const columnStep = isHorizontal ? 1 : 0;
  const endRow = row + (word.length - 1) * rowStep;
  const endColumn = column + (word.length - 1) * columnStep;

  if (row < 0 || column < 0 || endRow >= size || endColumn >= size) return false;

  const beforeRow = row - rowStep;
  const beforeColumn = column - columnStep;
  const afterRow = endRow + rowStep;
  const afterColumn = endColumn + columnStep;
  if (grid[beforeRow]?.[beforeColumn] || grid[afterRow]?.[afterColumn]) return false;

  let intersections = 0;
  for (let index = 0; index < word.length; index++) {
    const currentRow = row + index * rowStep;
    const currentColumn = column + index * columnStep;
    const existingLetter = grid[currentRow][currentColumn];
    if (existingLetter && existingLetter !== word[index]) return false;
    if (existingLetter) intersections++;

    const sideCells = isHorizontal
      ? [[currentRow - 1, currentColumn], [currentRow + 1, currentColumn]]
      : [[currentRow, currentColumn - 1], [currentRow, currentColumn + 1]];
    if (sideCells.some(([sideRow, sideColumn]) =>
      grid[sideRow]?.[sideColumn] && !existingLetter
    )) return false;
  }

  return intersections === 1;
};

const getCrosswordCandidates = (entry, placed, grid, size) => {
  const candidates = [];
  placed.forEach((existing) => {
    const crossesHorizontally = existing.direction === 'horizontal';
    const direction = crossesHorizontally ? 'vertical' : 'horizontal';

    existing.word.split('').forEach((existingLetter, existingIndex) => {
      entry.word.split('').forEach((letter, wordIndex) => {
        if (letter !== existingLetter) return;

        const crossingRow = existing.row + (crossesHorizontally ? 0 : existingIndex);
        const crossingColumn = existing.column + (crossesHorizontally ? existingIndex : 0);
        const row = crossingRow - (direction === 'vertical' ? wordIndex : 0);
        const column = crossingColumn - (direction === 'horizontal' ? wordIndex : 0);

        if (isValidCrosswordPlacement(entry.word, direction, row, column, grid, size)) {
          candidates.push({ entry, direction, row, column });
        }
      });
    });
  });

  return shuffle(candidates);
};

const addCrosswordEntry = (placement, grid) => {
  const { entry, direction, row, column } = placement;
  entry.word.split('').forEach((letter, index) => {
    const currentRow = row + (direction === 'vertical' ? index : 0);
    const currentColumn = column + (direction === 'horizontal' ? index : 0);
    grid[currentRow][currentColumn] = letter;
  });
  return { ...placement, word: entry.word, clue: entry.clue };
};

const buildCrossword = (entries, size) => {
  const grid = Array.from({ length: size }, () => Array(size).fill(''));
  const firstEntry = entries[0];
  const firstPlacement = {
    entry: firstEntry,
    direction: 'horizontal',
    row: Math.floor(size / 2),
    column: Math.floor((size - firstEntry.word.length) / 2),
  };
  const placed = [addCrosswordEntry(firstPlacement, grid)];

  for (const entry of entries.slice(1)) {
    const candidates = getCrosswordCandidates(entry, placed, grid, size);
    if (!candidates.length) return null;
    placed.push(addCrosswordEntry(candidates[0], grid));
  }

  return { grid, placed };
};

const numberCrossword = (grid, placed) => {
  const numbers = {};
  const clues = { horizontal: [], vertical: [] };
  let nextNumber = 1;

  for (let row = 0; row < grid.length; row++) {
    for (let column = 0; column < grid[row].length; column++) {
      if (!grid[row][column]) continue;
      const startsAcross = !grid[row][column - 1] && grid[row][column + 1];
      const startsDown = !grid[row - 1]?.[column] && grid[row + 1]?.[column];
      if (!startsAcross && !startsDown) continue;

      const key = `${row}-${column}`;
      numbers[key] = nextNumber;
      placed
        .filter((entry) => entry.row === row && entry.column === column)
        .forEach((entry) => {
          clues[entry.direction].push({
            num: nextNumber,
            text: entry.clue,
            answer: entry.word,
          });
        });
      nextNumber++;
    }
  }

  return { numbers, clues };
};

export const generateForestCrossword = () => {
  const size = 13;

  for (let attempt = 0; attempt < 300; attempt++) {
    const selectedEntries = shuffle(CROSSWORD_ENTRIES).slice(0, 5);
    const generated = buildCrossword(selectedEntries, size);
    if (!generated) continue;

    const { grid, placed } = generated;
    const { numbers, clues } = numberCrossword(grid, placed);
    const cells = shuffle(placed.flatMap((entry) =>
      entry.word.split('').map((letter, index) => ({
        key: `${entry.row + (entry.direction === 'vertical' ? index : 0)}-${entry.column + (entry.direction === 'horizontal' ? index : 0)}`,
        letter,
      }))
    ));
    const preFilledLetters = {};
    const preFilledCount = Math.min(5, Math.max(3, Math.floor(cells.length / 9)));
    cells.slice(0, preFilledCount).forEach(({ key, letter }) => {
      preFilledLetters[key] = letter;
    });

    return {
      rows: size,
      cols: size,
      gridModel: grid.map((row) => row.map((letter) => letter || '#')),
      cellNumbers: numbers,
      clues,
      entries: placed.map(({ word, clue }) => ({ word, clue })),
      preFilledLetters,
    };
  }

  throw new Error('No se pudo generar un crucigrama válido con las palabras del bosque.');
};

export const generateRandomWordSearch = (wordSets, gridSize) => {
  if (!wordSets.length || !Number.isInteger(gridSize) || gridSize < 1) {
    throw new Error('La sopa de letras necesita palabras y un tamaño de cuadrícula válido.');
  }

  const words = shuffle(wordSets[Math.floor(Math.random() * wordSets.length)]);
  if (words.some((word) => word.length > gridSize)) {
    throw new Error('Una palabra no cabe en el tamaño de cuadrícula seleccionado.');
  }

  const grid = Array.from({ length: gridSize }, () => Array(gridSize).fill(''));
  const solutions = {};

  const placeWord = (wordIndex) => {
    if (wordIndex === words.length) return true;

    const word = words[wordIndex];
    const placements = [];
    DIRECTIONS.forEach(([rowStep, columnStep]) => {
      for (let row = 0; row < gridSize; row++) {
        for (let column = 0; column < gridSize; column++) {
          const endRow = row + (word.length - 1) * rowStep;
          const endColumn = column + (word.length - 1) * columnStep;
          if (endRow >= 0 && endRow < gridSize && endColumn >= 0 && endColumn < gridSize) {
            placements.push({ row, column, rowStep, columnStep });
          }
        }
      }
    });

    for (const { row, column, rowStep, columnStep } of shuffle(placements)) {
      const coordinates = Array.from({ length: word.length }, (_, index) => ({
        row: row + index * rowStep,
        column: column + index * columnStep,
        id: `${row + index * rowStep}-${column + index * columnStep}`,
      }));
      const previousLetters = coordinates.map(({ row: currentRow, column: currentColumn }) =>
        grid[currentRow][currentColumn]
      );

      if (coordinates.some(({ row: currentRow, column: currentColumn }, index) =>
        grid[currentRow][currentColumn] && grid[currentRow][currentColumn] !== word[index]
      )) continue;

      coordinates.forEach(({ row: currentRow, column: currentColumn }, index) => {
        grid[currentRow][currentColumn] = word[index];
      });
      solutions[word] = coordinates.map(({ id }) => id);

      if (placeWord(wordIndex + 1)) return true;

      coordinates.forEach(({ row: currentRow, column: currentColumn }, index) => {
        grid[currentRow][currentColumn] = previousLetters[index];
      });
      delete solutions[word];
    }

    return false;
  };

  if (!placeWord(0)) {
    throw new Error('No se pudo generar una sopa de letras válida.');
  }

  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return {
    grid: grid.map((row) => row.map((letter) =>
      letter || letters[Math.floor(Math.random() * letters.length)]
    )),
    solutions,
  };
};

export const BOOKLET_WORD_SEARCH = [BOOKLET_WORDS];
