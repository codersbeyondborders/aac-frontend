
import { Tile } from './types';

export const TILE_COLOR_OPTIONS = [
    { value: 'sunrise', label: 'Sunrise Yellow', bg: 'bg-amber-100', border: 'border-amber-300' },
    { value: 'ocean', label: 'Ocean Blue', bg: 'bg-sky-100', border: 'border-sky-300' },
    { value: 'forest', label: 'Forest Green', bg: 'bg-emerald-100', border: 'border-emerald-300' },
    { value: 'blush', label: 'Blush Pink', bg: 'bg-rose-100', border: 'border-rose-300' },
    { value: 'lavender', label: 'Lavender Purple', bg: 'bg-purple-100', border: 'border-purple-300' },
    { value: 'slate', label: 'Calm Slate', bg: 'bg-slate-100', border: 'border-slate-300' },
];

const TILE_COLOR_STYLES: Record<string, { bg: string; border: string }> = TILE_COLOR_OPTIONS.reduce((acc, option) => {
    acc[option.value] = { bg: option.bg, border: option.border };
    return acc;
}, {} as Record<string, { bg: string; border: string }>);

TILE_COLOR_STYLES.default = { bg: 'bg-gray-100', border: 'border-gray-300' };

const CATEGORY_TO_COLOR: Record<string, string> = {
    People: 'sunrise',
    Actions: 'blush',
    Food: 'forest',
    Things: 'ocean',
};

export const getDefaultTileColor = (category?: string) => CATEGORY_TO_COLOR[category ?? ''] ?? 'default';

export const getTileColorStyle = (tile: { category?: string; color?: string }) => {
    const colorKey = tile.color || getDefaultTileColor(tile.category);
    return TILE_COLOR_STYLES[colorKey ?? 'default'] ?? TILE_COLOR_STYLES.default;
};

export const CATEGORY_COLORS: { [key: string]: { bg: string; border: string } } = new Proxy({}, {
    get(_, prop: string) {
        if (prop === 'Default') {
            return TILE_COLOR_STYLES.default;
        }
        return TILE_COLOR_STYLES[CATEGORY_TO_COLOR[prop] ?? 'default'] ?? TILE_COLOR_STYLES.default;
    }
}) as any;

export const DEFAULT_TILES: Tile[] = [
    { id: '1', label: 'I/Me/My', image: 'https://twemoji.maxcdn.com/v/latest/svg/1f9d2.svg', audio: '', category: 'People', color: CATEGORY_TO_COLOR.People },
    { id: '2', label: 'Friend', image: 'https://twemoji.maxcdn.com/v/latest/svg/1f9d1-200d-1f91d-200d-1f9d1.svg', audio: '', category: 'People', color: CATEGORY_TO_COLOR.People },
    { id: '3', label: 'Kain (eat)', image: '', audio: '', category: 'Actions', color: CATEGORY_TO_COLOR.Actions },
    { id: '4', label: 'Drink', image: '', audio: '', category: 'Actions', color: CATEGORY_TO_COLOR.Actions },
    { id: '5', label: 'tubig (water)', image: '', audio: '', category: 'Food', color: CATEGORY_TO_COLOR.Food },
    { id: '6', label: 'Milk', image: '', audio: '', category: 'Food', color: CATEGORY_TO_COLOR.Food },
    { id: '7', label: 'Nanay', image: 'https://twemoji.maxcdn.com/v/latest/svg/1f469.svg', audio: '', category: 'People', color: CATEGORY_TO_COLOR.People },
    { id: '8', label: 'Tatay', image: 'https://twemoji.maxcdn.com/v/latest/svg/1f468.svg', audio: '', category: 'People', color: CATEGORY_TO_COLOR.People },
    { id: '9', label: 'Go', image: '', audio: '', category: 'Actions', color: CATEGORY_TO_COLOR.Actions },
    { id: '10', label: 'Tulog (sleep)', image: '', audio: '', category: 'Actions', color: CATEGORY_TO_COLOR.Actions },
    { id: '11', label: 'Apple', image: '', audio: '', category: 'Food', color: CATEGORY_TO_COLOR.Food },
    { id: '12', label: 'Rice', image: '', audio: '', category: 'Food', color: CATEGORY_TO_COLOR.Food },
    { id: '13', label: 'Lola', image: 'https://twemoji.maxcdn.com/v/latest/svg/1f475.svg', audio: '', category: 'People', color: CATEGORY_TO_COLOR.People },
    { id: '14', label: 'Lolo', image: 'https://twemoji.maxcdn.com/v/latest/svg/1f474.svg', audio: '', category: 'People', color: CATEGORY_TO_COLOR.People },
    { id: '15', label: 'Bye', image: '', audio: '', category: 'Actions', color: CATEGORY_TO_COLOR.Actions },
    { id: '16', label: 'Brush', image: '', audio: '', category: 'Actions', color: CATEGORY_TO_COLOR.Actions },
    { id: '17', label: 'Toothbrush', image: '', audio: '', category: 'Things', color: CATEGORY_TO_COLOR.Things },
    { id: '18', label: 'Comb', image: '', audio: '', category: 'Things', color: CATEGORY_TO_COLOR.Things },
    { id: '19', label: 'Teacher', image: 'https://twemoji.maxcdn.com/v/latest/svg/1f9d1-200d-1f3eb.svg', audio: '', category: 'People', color: CATEGORY_TO_COLOR.People },
    { id: '20', label: 'Therapist', image: 'https://twemoji.maxcdn.com/v/latest/svg/1f9d1-200d-2695-fe0f.svg', audio: '', category: 'People', color: CATEGORY_TO_COLOR.People },
    { id: '21', label: 'Get', image: '', audio: '', category: 'Actions', color: CATEGORY_TO_COLOR.Actions },
    { id: '22', label: 'Open', image: '', audio: '', category: 'Actions', color: CATEGORY_TO_COLOR.Actions },
    { id: '23', label: 'Soap', image: '', audio: '', category: 'Things', color: CATEGORY_TO_COLOR.Things },
    { id: '24', label: 'Blanket', image: '', audio: '', category: 'Things', color: CATEGORY_TO_COLOR.Things },
];

export const COUNTRIES = ['Philippines', 'USA', 'Canada', 'Australia'];
export const REGIONS: { [key: string]: string[] } = {
    'Philippines': ['Luzon', 'Visayas', 'Mindanao'],
    'USA': ['Northeast', 'Midwest', 'South', 'West'],
    'Canada': ['Atlantic', 'Central', 'Prairies', 'West Coast', 'North'],
    'Australia': ['New South Wales', 'Victoria', 'Queensland', 'Western Australia', 'South Australia', 'Tasmania'],
};
export const LANGUAGES = ['Tagalog', 'English', 'Cebuano', 'Ilocano'];
export const DIALECTS: { [key: string]: string[] } = {
    'Tagalog': ['Manila', 'Batangas', 'Bulacan'],
    'English': ['American English', 'British English', 'Australian English'],
    'Cebuano': ['Standard Cebuano', 'Boholano'],
    'Ilocano': ['Northern', 'Southern'],
};
export const GENDERS = ['Male', 'Female', 'Non-binary', 'Prefer not to say'];
export const RELIGIONS = ['Roman Catholic', 'Christianity', 'Islam', 'Buddhism', 'Agnostic', 'Atheist'];
export const ETHNICITIES = ['Filipino', 'American', 'Canadian', 'Australian', 'Chinese', 'Spanish'];
export const CATEGORIES: string[] = ['People', 'Actions', 'Things', 'Food'];
export const ACCENTS = ['Kore', 'Puck', 'Charon', 'Fenrir'];
