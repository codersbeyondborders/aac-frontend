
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

const TEMPLATE_ICON_PATHS = {
    food: '/assets/templates/food.png',
    activities: '/assets/templates/activities.png',
    school: '/assets/templates/school.png',
} as const;

export const BLANK_TEMPLATE: BoardTemplate = {
    title: 'New Blank Board',
    description: 'A new communication board.',
    grid: createGrid([]),
};

export const DEFAULT_TEMPLATES: BoardTemplate[] = [
    {
        title: 'Food & Meals',
        description: 'Talk about snacks, drinks, and mealtime needs.',
        icon: TEMPLATE_ICON_PATHS.food,
        grid: createGrid([
            [findTileByLabel('Drink'), findTileByLabel('Water'), findTileByLabel('Milk'), findTileByLabel('Snack'), findTileByLabel('Soup'), findTileByLabel('Pizza')],
            [findTileByLabel('Apple'), findTileByLabel('Banana'), findTileByLabel('Vegetable'), findTileByLabel('Breakfast'), findTileByLabel('Lunch'), findTileByLabel('Dish')],
        ]),
    },
    {
        title: 'Activities',
        description: 'Share choices for play, movement, and everyday actions.',
        icon: TEMPLATE_ICON_PATHS.activities,
        grid: createGrid([
            [findTileByLabel('Hello'), findTileByLabel('Yes'), findTileByLabel('No'), findTileByLabel('Help'), findTileByLabel('Speak'), findTileByLabel('Listen')],
            [findTileByLabel('Stop'), findTileByLabel('Good'), findTileByLabel('Bad'), findTileByLabel('Bag'), findTileByLabel('Drink'), findTileByLabel('Snack')],
        ]),
    },
    {
        title: 'School',
        description: 'Quick access to school people, places, and requests.',
        icon: TEMPLATE_ICON_PATHS.school,
        grid: createGrid([
            [findTileByLabel('Teacher'), findTileByLabel('Lecture'), findTileByLabel('Book'), findTileByLabel('Pencil'), findTileByLabel('Computer'), findTileByLabel('Bag')],
            [findTileByLabel('Help'), findTileByLabel('Listen'), findTileByLabel('Speak'), findTileByLabel('Yes'), findTileByLabel('No'), findTileByLabel('Lunch')],
        ]),
    },
];
