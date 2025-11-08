
import { BoardTemplate, Tile } from './types';
import { DEFAULT_TILES } from './constants';

const findTileByLabel = (label: string): Tile | null => {
    return DEFAULT_TILES.find(t => t.label === label) || null;
};

const GRID_ROWS = 4;
const GRID_COLS = 6;

const createGrid = (tiles: (Tile | null)[][]): (Tile | null)[][] => {
    const grid = Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(null));
    for (let i = 0; i < Math.min(tiles.length, GRID_ROWS); i++) {
        for (let j = 0; j < Math.min(tiles[i].length, GRID_COLS); j++) {
            grid[i][j] = tiles[i][j];
        }
    }
    return grid;
};

export const BLANK_TEMPLATE: BoardTemplate = {
    title: 'New Board',
    description: 'A new communication board.',
    grid: createGrid([]),
};

export const DEFAULT_TEMPLATES: BoardTemplate[] = [
    {
        title: 'Daily Routine',
        description: 'Tiles for common daily activities.',
        grid: createGrid([
            [findTileByLabel('Kain (eat)'), findTileByLabel('Drink'), findTileByLabel('Tulog (sleep)'), findTileByLabel('Go'), findTileByLabel('Brush'), findTileByLabel('Open')],
            [findTileByLabel('Nanay'), findTileByLabel('Tatay'), findTileByLabel('Teacher'), findTileByLabel('Toothbrush'), findTileByLabel('Blanket'), findTileByLabel('Soap')],
        ]),
    },
    {
        title: 'Meal Time',
        description: 'Communicate about food and drinks.',
        grid: createGrid([
            [findTileByLabel('Kain (eat)'), findTileByLabel('Drink'), findTileByLabel('tubig (water)'), findTileByLabel('Milk'), findTileByLabel('Apple'), findTileByLabel('Rice')],
            [findTileByLabel('Get'), findTileByLabel('Open')],
        ]),
    },
    {
        title: 'Important People',
        description: 'Tiles for family, friends, and helpers.',
        grid: createGrid([
            [findTileByLabel('Nanay'), findTileByLabel('Tatay'), findTileByLabel('Lola'), findTileByLabel('Lolo'), findTileByLabel('Teacher'), findTileByLabel('Therapist')],
            [findTileByLabel('Friend'), findTileByLabel('I/Me/My')],
        ]),
    }
];
