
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

const TILE_ICON_BASE_PATH = '/assets/tiles';

const TILE_ICON_PATHS = {
    'people-hello': `${TILE_ICON_BASE_PATH}/hello.png`,
    'people-teacher': `${TILE_ICON_BASE_PATH}/teacher.png`,
    'actions-yes': `${TILE_ICON_BASE_PATH}/yes.png`,
    'actions-no': `${TILE_ICON_BASE_PATH}/no.png`,
    'actions-help': `${TILE_ICON_BASE_PATH}/help.png`,
    'actions-speak': `${TILE_ICON_BASE_PATH}/speak.png`,
    'actions-listen': `${TILE_ICON_BASE_PATH}/listen.png`,
    'actions-stop': `${TILE_ICON_BASE_PATH}/stop.png`,
    'actions-good': `${TILE_ICON_BASE_PATH}/good.png`,
    'actions-bad': `${TILE_ICON_BASE_PATH}/bad.png`,
    'actions-lecture': `${TILE_ICON_BASE_PATH}/lecture.png`,
    'things-bag': `${TILE_ICON_BASE_PATH}/bag.png`,
    'things-book': `${TILE_ICON_BASE_PATH}/book.png`,
    'things-pencil': `${TILE_ICON_BASE_PATH}/pencil.png`,
    'things-computer': `${TILE_ICON_BASE_PATH}/computer.png`,
    'food-drink': `${TILE_ICON_BASE_PATH}/drink.png`,
    'food-water': `${TILE_ICON_BASE_PATH}/water.png`,
    'food-milk': `${TILE_ICON_BASE_PATH}/milk.png`,
    'food-breakfast': `${TILE_ICON_BASE_PATH}/breakfast.png`,
    'food-lunch': `${TILE_ICON_BASE_PATH}/lunch.png`,
    'food-snack': `${TILE_ICON_BASE_PATH}/snack.png`,
    'food-soup': `${TILE_ICON_BASE_PATH}/soup.png`,
    'food-pizza': `${TILE_ICON_BASE_PATH}/pizza.png`,
    'food-apple': `${TILE_ICON_BASE_PATH}/apple.png`,
    'food-banana': `${TILE_ICON_BASE_PATH}/banana.png`,
    'food-vegetable': `${TILE_ICON_BASE_PATH}/vegetable.png`,
    'food-dish': `${TILE_ICON_BASE_PATH}/dish.png`,
} as const;

export const DEFAULT_TILES: Tile[] = [
    { id: 'people-hello', label: 'Hello', image: TILE_ICON_PATHS['people-hello'], audio: '', category: 'People', color: CATEGORY_TO_COLOR.People },
    { id: 'people-teacher', label: 'Teacher', image: TILE_ICON_PATHS['people-teacher'], audio: '', category: 'People', color: CATEGORY_TO_COLOR.People },
    { id: 'actions-yes', label: 'Yes', image: TILE_ICON_PATHS['actions-yes'], audio: '', category: 'Actions', color: CATEGORY_TO_COLOR.Actions },
    { id: 'actions-no', label: 'No', image: TILE_ICON_PATHS['actions-no'], audio: '', category: 'Actions', color: CATEGORY_TO_COLOR.Actions },
    { id: 'actions-help', label: 'Help', image: TILE_ICON_PATHS['actions-help'], audio: '', category: 'Actions', color: CATEGORY_TO_COLOR.Actions },
    { id: 'actions-speak', label: 'Speak', image: TILE_ICON_PATHS['actions-speak'], audio: '', category: 'Actions', color: CATEGORY_TO_COLOR.Actions },
    { id: 'actions-listen', label: 'Listen', image: TILE_ICON_PATHS['actions-listen'], audio: '', category: 'Actions', color: CATEGORY_TO_COLOR.Actions },
    { id: 'actions-stop', label: 'Stop', image: TILE_ICON_PATHS['actions-stop'], audio: '', category: 'Actions', color: CATEGORY_TO_COLOR.Actions },
    { id: 'actions-good', label: 'Good', image: TILE_ICON_PATHS['actions-good'], audio: '', category: 'Actions', color: CATEGORY_TO_COLOR.Actions },
    { id: 'actions-bad', label: 'Bad', image: TILE_ICON_PATHS['actions-bad'], audio: '', category: 'Actions', color: CATEGORY_TO_COLOR.Actions },
    { id: 'actions-lecture', label: 'Lecture', image: TILE_ICON_PATHS['actions-lecture'], audio: '', category: 'Actions', color: CATEGORY_TO_COLOR.Actions },
    { id: 'things-bag', label: 'Bag', image: TILE_ICON_PATHS['things-bag'], audio: '', category: 'Things', color: CATEGORY_TO_COLOR.Things },
    { id: 'things-book', label: 'Book', image: TILE_ICON_PATHS['things-book'], audio: '', category: 'Things', color: CATEGORY_TO_COLOR.Things },
    { id: 'things-pencil', label: 'Pencil', image: TILE_ICON_PATHS['things-pencil'], audio: '', category: 'Things', color: CATEGORY_TO_COLOR.Things },
    { id: 'things-computer', label: 'Computer', image: TILE_ICON_PATHS['things-computer'], audio: '', category: 'Things', color: CATEGORY_TO_COLOR.Things },
    { id: 'food-drink', label: 'Drink', image: TILE_ICON_PATHS['food-drink'], audio: '', category: 'Food', color: CATEGORY_TO_COLOR.Food },
    { id: 'food-water', label: 'Water', image: TILE_ICON_PATHS['food-water'], audio: '', category: 'Food', color: CATEGORY_TO_COLOR.Food },
    { id: 'food-milk', label: 'Milk', image: TILE_ICON_PATHS['food-milk'], audio: '', category: 'Food', color: CATEGORY_TO_COLOR.Food },
    { id: 'food-breakfast', label: 'Breakfast', image: TILE_ICON_PATHS['food-breakfast'], audio: '', category: 'Food', color: CATEGORY_TO_COLOR.Food },
    { id: 'food-lunch', label: 'Lunch', image: TILE_ICON_PATHS['food-lunch'], audio: '', category: 'Food', color: CATEGORY_TO_COLOR.Food },
    { id: 'food-snack', label: 'Snack', image: TILE_ICON_PATHS['food-snack'], audio: '', category: 'Food', color: CATEGORY_TO_COLOR.Food },
    { id: 'food-soup', label: 'Soup', image: TILE_ICON_PATHS['food-soup'], audio: '', category: 'Food', color: CATEGORY_TO_COLOR.Food },
    { id: 'food-pizza', label: 'Pizza', image: TILE_ICON_PATHS['food-pizza'], audio: '', category: 'Food', color: CATEGORY_TO_COLOR.Food },
    { id: 'food-apple', label: 'Apple', image: TILE_ICON_PATHS['food-apple'], audio: '', category: 'Food', color: CATEGORY_TO_COLOR.Food },
    { id: 'food-banana', label: 'Banana', image: TILE_ICON_PATHS['food-banana'], audio: '', category: 'Food', color: CATEGORY_TO_COLOR.Food },
    { id: 'food-vegetable', label: 'Vegetable', image: TILE_ICON_PATHS['food-vegetable'], audio: '', category: 'Food', color: CATEGORY_TO_COLOR.Food },
    { id: 'food-dish', label: 'Dish', image: TILE_ICON_PATHS['food-dish'], audio: '', category: 'Food', color: CATEGORY_TO_COLOR.Food },
];

export const COUNTRY_REGION_MAP: Record<string, string[]> = {
    'United States': [
        'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware', 'Florida',
        'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine',
        'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska',
        'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio',
        'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas',
        'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming'
    ],
    'Canada': ['Alberta', 'British Columbia', 'Manitoba', 'New Brunswick', 'Newfoundland and Labrador', 'Nova Scotia', 'Ontario', 'Prince Edward Island', 'Quebec', 'Saskatchewan', 'Yukon', 'Northwest Territories', 'Nunavut'],
    'Australia': ['New South Wales', 'Victoria', 'Queensland', 'Western Australia', 'South Australia', 'Tasmania', 'Northern Territory', 'Australian Capital Territory'],
    'United Kingdom': ['England', 'Scotland', 'Wales', 'Northern Ireland'],
    'India': ['Andhra Pradesh', 'Assam', 'Bihar', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'],
    'Japan': ['Hokkaido', 'Tohoku', 'Kanto', 'Chubu', 'Kansai', 'Chugoku', 'Shikoku', 'Kyushu'],
    'China': ['Beijing', 'Shanghai', 'Tianjin', 'Guangdong', 'Zhejiang', 'Jiangsu', 'Fujian', 'Hubei', 'Shandong', 'Sichuan', 'Yunnan', 'Xinjiang', 'Tibet', 'Hong Kong', 'Macau'],
    'Germany': ['Baden-Württemberg', 'Bavaria', 'Berlin', 'Brandenburg', 'Bremen', 'Hamburg', 'Hesse', 'Lower Saxony', 'Mecklenburg-Vorpommern', 'North Rhine-Westphalia', 'Rhineland-Palatinate', 'Saarland', 'Saxony', 'Saxony-Anhalt', 'Schleswig-Holstein', 'Thuringia'],
    'France': ['Auvergne-Rhône-Alpes', 'Bourgogne-Franche-Comté', 'Brittany', 'Centre-Val de Loire', 'Corsica', 'Grand Est', 'Hauts-de-France', 'Île-de-France', 'Normandy', 'Nouvelle-Aquitaine', 'Occitanie', 'Pays de la Loire', 'Provence-Alpes-Côte d\'Azur'],
    'Spain': ['Andalusia', 'Aragon', 'Asturias', 'Balearic Islands', 'Basque Country', 'Canary Islands', 'Cantabria', 'Castile and León', 'Castile-La Mancha', 'Catalonia', 'Extremadura', 'Galicia', 'La Rioja', 'Madrid', 'Murcia', 'Navarre', 'Valencian Community'],
    'Brazil': ['Acre', 'Alagoas', 'Amapá', 'Amazonas', 'Bahia', 'Ceará', 'Distrito Federal', 'Espírito Santo', 'Goiás', 'Maranhão', 'Mato Grosso', 'Mato Grosso do Sul', 'Minas Gerais', 'Pará', 'Paraíba', 'Paraná', 'Pernambuco', 'Piauí', 'Rio de Janeiro', 'Rio Grande do Norte', 'Rio Grande do Sul', 'Rondônia', 'Roraima', 'Santa Catarina', 'São Paulo', 'Sergipe', 'Tocantins'],
    'Mexico': ['Aguascalientes', 'Baja California', 'Baja California Sur', 'Campeche', 'Chiapas', 'Chihuahua', 'Coahuila', 'Colima', 'Durango', 'Guanajuato', 'Guerrero', 'Hidalgo', 'Jalisco', 'Mexico City', 'México State', 'Michoacán', 'Morelos', 'Nayarit', 'Nuevo León', 'Oaxaca', 'Puebla', 'Querétaro', 'Quintana Roo', 'San Luis Potosí', 'Sinaloa', 'Sonora', 'Tabasco', 'Tamaulipas', 'Tlaxcala', 'Veracruz', 'Yucatán', 'Zacatecas'],
    'Philippines': ['Luzon', 'Visayas', 'Mindanao'],
    'South Africa': ['Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 'Limpopo', 'Mpumalanga', 'North West', 'Northern Cape', 'Western Cape'],
    'Nigeria': ['Abuja FCT', 'Anambra', 'Bauchi', 'Benue', 'Borno', 'Delta', 'Edo', 'Enugu', 'Imo', 'Kaduna', 'Kano', 'Lagos', 'Ogun', 'Ondo', 'Oyo', 'Plateau', 'Rivers', 'Sokoto'],
    'Kenya': ['Central', 'Coast', 'Eastern', 'Nairobi', 'North Eastern', 'Nyanza', 'Rift Valley', 'Western'],
    'Indonesia': ['Aceh', 'Bali', 'Banten', 'Central Java', 'East Java', 'Jakarta', 'North Sumatra', 'South Sulawesi', 'West Java', 'Yogyakarta'],
    'Thailand': ['Bangkok', 'Central', 'Eastern', 'Northern', 'Northeastern', 'Southern', 'Western'],
    'Vietnam': ['Hanoi', 'Ho Chi Minh City', 'Red River Delta', 'North Central Coast', 'South Central Coast', 'Central Highlands', 'Mekong Delta'],
    'South Korea': ['Seoul', 'Busan', 'Daegu', 'Incheon', 'Gwangju', 'Daejeon', 'Ulsan', 'Sejong', 'Gyeonggi', 'Gangwon', 'North Chungcheong', 'South Chungcheong', 'North Jeolla', 'South Jeolla', 'North Gyeongsang', 'South Gyeongsang', 'Jeju'],
    'Italy': ['Abruzzo', 'Basilicata', 'Calabria', 'Campania', 'Emilia-Romagna', 'Friuli Venezia Giulia', 'Lazio', 'Liguria', 'Lombardy', 'Marche', 'Molise', 'Piedmont', 'Sardinia', 'Sicily', 'Trentino-Alto Adige', 'Tuscany', 'Umbria', 'Aosta Valley', 'Veneto'],
    'Netherlands': ['Drenthe', 'Flevoland', 'Friesland', 'Gelderland', 'Groningen', 'Limburg', 'North Brabant', 'North Holland', 'Overijssel', 'South Holland', 'Utrecht', 'Zeeland'],
    'Sweden': ['Götaland', 'Svealand', 'Norrland'],
    'Norway': ['Eastern Norway', 'Western Norway', 'Northern Norway', 'Central Norway', 'Southern Norway'],
    'Finland': ['Helsinki-Uusimaa', 'Southwest Finland', 'Tavastia Proper', 'Satakunta', 'Pirkanmaa', 'Ostrobothnia', 'Lapland'],
    'Denmark': ['Capital Region', 'Central Jutland', 'North Jutland', 'Zealand', 'Southern Denmark'],
    'Poland': ['Greater Poland', 'Kuyavian-Pomeranian', 'Lesser Poland', 'Łódź', 'Lower Silesian', 'Lublin', 'Lubusz', 'Masovian', 'Opole', 'Podkarpackie', 'Podlaskie', 'Pomeranian', 'Silesian', 'Świętokrzyskie', 'Warmian-Masurian', 'West Pomeranian'],
    'Turkey': ['Aegean', 'Black Sea', 'Central Anatolia', 'Eastern Anatolia', 'Marmara', 'Mediterranean', 'Southeastern Anatolia'],
    'Saudi Arabia': ['Riyadh', 'Makkah', 'Madinah', 'Eastern', 'Asir', 'Tabuk', 'Hail', 'Northern Borders', 'Jizan', 'Najran', 'Al Bahah', 'Al Jouf'],
    'United Arab Emirates': ['Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah'],
    'Egypt': ['Alexandria', 'Aswan', 'Asyut', 'Cairo', 'Dakahlia', 'Giza', 'Luxor', 'Port Said', 'Red Sea', 'Sharqia', 'Suez'],
    'Morocco': ['Casablanca-Settat', 'Rabat-Salé-Kénitra', 'Marrakesh-Safi', 'Fès-Meknès', 'Tangier-Tétouan-Al Hoceïma', 'Souss-Massa', 'Béni Mellal-Khénifra', 'Drâa-Tafilalet'],
    'Argentina': ['Buenos Aires', 'Catamarca', 'Chaco', 'Chubut', 'Córdoba', 'Corrientes', 'Entre Ríos', 'Formosa', 'Jujuy', 'La Pampa', 'La Rioja', 'Mendoza', 'Misiones', 'Neuquén', 'Río Negro', 'Salta', 'San Juan', 'San Luis', 'Santa Cruz', 'Santa Fe', 'Santiago del Estero', 'Tierra del Fuego', 'Tucumán'],
    'Chile': ['Arica y Parinacota', 'Tarapacá', 'Antofagasta', 'Atacama', 'Coquimbo', 'Valparaíso', 'Metropolitan', 'O’Higgins', 'Maule', 'Ñuble', 'Bío-Bío', 'Araucanía', 'Los Ríos', 'Los Lagos', 'Aysén', 'Magallanes'],
    'Colombia': ['Amazonas', 'Antioquia', 'Atlántico', 'Bolívar', 'Boyacá', 'Caldas', 'Caquetá', 'Cauca', 'Cesar', 'Chocó', 'Córdoba', 'Cundinamarca', 'La Guajira', 'Magdalena', 'Meta', 'Nariño', 'Norte de Santander', 'Quindío', 'Risaralda', 'Santander', 'Sucre', 'Tolima', 'Valle del Cauca'],
    'Peru': ['Amazonas', 'Ancash', 'Apurímac', 'Arequipa', 'Ayacucho', 'Cajamarca', 'Cusco', 'Huancavelica', 'Huánuco', 'Ica', 'Junín', 'La Libertad', 'Lambayeque', 'Lima', 'Loreto', 'Madre de Dios', 'Moquegua', 'Pasco', 'Piura', 'Puno', 'San Martín', 'Tacna', 'Tumbes', 'Ucayali'],
    'New Zealand': ['Auckland', 'Bay of Plenty', 'Canterbury', 'Gisborne', 'Hawke’s Bay', 'Manawatu-Whanganui', 'Marlborough', 'Nelson', 'Northland', 'Otago', 'Southland', 'Taranaki', 'Tasman', 'Waikato', 'Wellington', 'West Coast'],
    'Singapore': ['Central Region', 'East Region', 'North Region', 'North-East Region', 'West Region'],
    'Ireland': ['Connacht', 'Leinster', 'Munster', 'Ulster'],
    'Israel': ['Central', 'Haifa', 'Jerusalem', 'Northern', 'Southern', 'Tel Aviv'],
    'Greece': ['Attica', 'Central Greece', 'Central Macedonia', 'Crete', 'Eastern Macedonia and Thrace', 'Epirus', 'Ionian Islands', 'North Aegean', 'Peloponnese', 'South Aegean', 'Thessaly', 'Western Greece', 'Western Macedonia'],
    'Portugal': ['Alentejo', 'Algarve', 'Azores', 'Centro', 'Lisbon', 'Madeira', 'Norte'],
    'Switzerland': ['Aargau', 'Appenzell Ausserrhoden', 'Appenzell Innerrhoden', 'Basel-Landschaft', 'Basel-Stadt', 'Bern', 'Fribourg', 'Geneva', 'Glarus', 'Graubünden', 'Jura', 'Lucerne', 'Neuchâtel', 'Nidwalden', 'Obwalden', 'Schaffhausen', 'Schwyz', 'Solothurn', 'St. Gallen', 'Thurgau', 'Ticino', 'Uri', 'Valais', 'Vaud', 'Zug', 'Zurich']
};

export const COUNTRY_OPTIONS = Object.keys(COUNTRY_REGION_MAP)
    .sort((a, b) => a.localeCompare(b))
    .map(country => ({ label: country, value: country }));

export const LANGUAGE_DIALECT_MAP: Record<string, string[]> = {
    'English': ['American English', 'British English', 'Australian English', 'Canadian English', 'Indian English', 'New Zealand English', 'Scottish English'],
    'Tagalog': ['Manila', 'Batangas', 'Bulacan', 'Cavite', 'Laguna'],
    'Cebuano': ['Standard Cebuano', 'Boholano', 'Mindanao Cebuano'],
    'Ilocano': ['Northern', 'Southern'],
    'Mandarin Chinese': ['Standard Mandarin', 'Taiwanese Mandarin', 'Singaporean Mandarin', 'Sichuanese'],
    'Cantonese': ['Guangzhou Cantonese', 'Hong Kong Cantonese', 'Macau Cantonese'],
    'Spanish': ['Castilian', 'Andalusian', 'Mexican', 'Rioplatense', 'Colombian'],
    'French': ['Parisian', 'Canadian', 'Swiss', 'West African'],
    'German': ['High German', 'Swiss German', 'Austrian', 'Low German'],
    'Hindi': ['Khari Boli', 'Braj', 'Awadhi', 'Bhojpuri'],
    'Arabic': ['Modern Standard Arabic', 'Egyptian Arabic', 'Gulf Arabic', 'Levantine Arabic', 'Maghrebi Arabic'],
    'Portuguese': ['European Portuguese', 'Brazilian Portuguese', 'African Portuguese'],
    'Bengali': ['Bangladeshi Bengali', 'West Bengali'],
    'Russian': ['Moscow', 'St. Petersburg', 'Siberian'],
    'Japanese': ['Tokyo Japanese', 'Kansai Japanese', 'Hokkaido Japanese'],
    'Korean': ['Seoul', 'Busan', 'Jeju'],
    'Vietnamese': ['Northern Vietnamese', 'Central Vietnamese', 'Southern Vietnamese'],
    'Thai': ['Central Thai', 'Northern Thai', 'Southern Thai', 'Isan Thai'],
    'Swahili': ['Kenyan Swahili', 'Tanzanian Swahili', 'Congo Swahili'],
    'Italian': ['Standard Italian', 'Tuscan', 'Sicilian', 'Neapolitan'],
    'Dutch': ['Netherlands Dutch', 'Belgian Dutch', 'Surinamese Dutch'],
    'Polish': ['Warsaw Polish', 'Silesian', 'Kashubian'],
    'Turkish': ['Istanbul Turkish', 'Aegean Turkish', 'Eastern Anatolian Turkish'],
    'Malay': ['Malaysian Malay', 'Indonesian Malay', 'Singaporean Malay'],
    'Indonesian': ['Standard Indonesian', 'Jakartan'],
    'Tamil': ['Indian Tamil', 'Sri Lankan Tamil', 'Singaporean Tamil'],
    'Telugu': ['Andhra Telugu', 'Telangana Telugu'],
    'Urdu': ['Pakistani Urdu', 'Indian Urdu'],
    'Persian': ['Iranian Persian', 'Dari', 'Tajik'],
    'None / Not Applicable': []
};

export const LANGUAGE_OPTIONS = Object.keys(LANGUAGE_DIALECT_MAP)
    .sort((a, b) => a.localeCompare(b))
    .map(language => ({ label: language, value: language }));

export const SECONDARY_LANGUAGE_OPTIONS = [
    { label: 'None / Not Applicable', value: 'None / Not Applicable' },
    ...LANGUAGE_OPTIONS.filter(option => option.value !== 'None / Not Applicable'),
];

export const GENDER_OPTIONS = [
    { label: 'Prefer not to say', value: 'Prefer not to say' },
    { label: 'Female', value: 'Female' },
    { label: 'Male', value: 'Male' },
    { label: 'Non-binary', value: 'Non-binary' },
];

export const RELIGION_OPTIONS = [
    { label: 'Prefer not to say', value: 'Prefer not to say' },
    { label: 'Roman Catholic', value: 'Roman Catholic' },
    { label: 'Christian (Other)', value: 'Christian (Other)' },
    { label: 'Islam', value: 'Islam' },
    { label: 'Buddhism', value: 'Buddhism' },
    { label: 'Hinduism', value: 'Hinduism' },
    { label: 'Judaism', value: 'Judaism' },
    { label: 'Sikhism', value: 'Sikhism' },
    { label: 'Indigenous Belief', value: 'Indigenous Belief' },
    { label: 'Agnostic', value: 'Agnostic' },
    { label: 'Atheist', value: 'Atheist' },
    { label: 'Other', value: 'Other' },
];

export const ETHNICITY_OPTIONS = [
    { label: 'Prefer not to say', value: 'Prefer not to say' },
    { label: 'African', value: 'African' },
    { label: 'African American / Black', value: 'African American / Black' },
    { label: 'Arab', value: 'Arab' },
    { label: 'Asian (East)', value: 'Asian (East)' },
    { label: 'Asian (South)', value: 'Asian (South)' },
    { label: 'Asian (Southeast)', value: 'Asian (Southeast)' },
    { label: 'Caucasian / White', value: 'Caucasian / White' },
    { label: 'Hispanic / Latino', value: 'Hispanic / Latino' },
    { label: 'Indigenous Peoples', value: 'Indigenous Peoples' },
    { label: 'Middle Eastern', value: 'Middle Eastern' },
    { label: 'Pacific Islander', value: 'Pacific Islander' },
    { label: 'Mixed', value: 'Mixed' },
    { label: 'Other', value: 'Other' },
];

export const CATEGORIES: string[] = ['People', 'Actions', 'Things', 'Food'];
export const VOICE_STYLES = [
    { label: 'Achird (Male)', value: 'achird' },
    { label: 'Puck (Male)', value: 'puck' },
    { label: 'Schedar (Male)', value: 'schedar' },
    { label: 'Callirrhoe (Female)', value: 'callirrhoe' },
    { label: 'Vindemiatrix (Female)', value: 'vindemiatrix' },
    { label: 'Sulafat (Female)', value: 'sulafat' },
];
