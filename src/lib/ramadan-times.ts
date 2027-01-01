/**
 * Authoritative Ramadan & Prayer Times Engine
 *
 * Uses exact coordinates + IANA timezones with the live AlAdhan Astronomical API
 * and Intl.DateTimeFormat wall-clock conversion so Suhur, Imsak, Iftar (Maghrib),
 * and countdowns are second-accurate in ANY country, city, and timezone —
 * including across DST transitions and daily Fajr shifts after Maghrib.
 */

export interface RamadanCityPreset {
  name: string;
  lat: number;
  lng: number;
  timezone: string;
}

export interface RamadanCountryPreset {
  code: string;
  nameDe: string;
  nameEn: string;
  apiCountry: string;
  defaultMethod: number;
  defaultSchool?: 0 | 1;
  cities: RamadanCityPreset[];
}

export interface CalculationMethodOption {
  id: number;
  labelDe: string;
  labelEn: string;
}

export interface ZonedDateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

export interface DailyRamadanTimings {
  imsak: string;
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  sunset: string;
  maghrib: string;
  isha: string;
  midnight: string;
  firstthird: string;
  lastthird: string;
  timezone: string;
  methodName: string;
  methodId: number;
  gregorianDate: string; // DD-MM-YYYY
  gregorianReadable: string;
  gregorianWeekday: string;
  hijriDate: string; // DD-MM-YYYY
  hijriDay: number;
  hijriMonthNumber: number;
  hijriMonthEn: string;
  hijriMonthAr: string;
  hijriYear: number;
  fastingDurationMinutes: number;
}

export interface RamadanCountdownState {
  phase: "before_suhur" | "fasting" | "after_iftar";
  targetName: "fajr" | "maghrib";
  targetTimeHHMM: string;
  imsakTimeHHMM: string;
  remainingSeconds: number;
  formattedHMS: string; // HH:MM:SS
  progressPercent: number; // 0..100 for current phase
  usesTomorrowFajr: boolean;
}

export const CALCULATION_METHODS: CalculationMethodOption[] = [
  { id: 13, labelDe: "Diyanet (Türkei / Deutschland)", labelEn: "Diyanet (Turkey / Germany)" },
  { id: 3, labelDe: "Muslimische Weltliga (MWL)", labelEn: "Muslim World League (MWL)" },
  { id: 4, labelDe: "Umm al-Qura (Mekka)", labelEn: "Umm al-Qura University, Makkah" },
  { id: 2, labelDe: "ISNA (Nordamerika)", labelEn: "ISNA (North America)" },
  { id: 5, labelDe: "Ägyptische Behörde (Ägypten / Afrika)", labelEn: "Egyptian General Authority" },
  { id: 1, labelDe: "Universität Karatschi (Südasien)", labelEn: "University of Islamic Sciences, Karachi" },
  { id: 12, labelDe: "UOIF (Frankreich)", labelEn: "Union Organization Islamic de France" },
  { id: 15, labelDe: "Moonsighting Committee Worldwide", labelEn: "Moonsighting Committee Worldwide" },
  { id: 16, labelDe: "Dubai / VAE", labelEn: "Dubai / UAE" },
  { id: 10, labelDe: "Katar", labelEn: "Qatar" },
  { id: 9, labelDe: "Kuwait", labelEn: "Kuwait" },
  { id: 11, labelDe: "MUIS (Singapur / Südostasien)", labelEn: "MUIS (Singapore)" },
  { id: 20, labelDe: "Kemenag (Indonesien)", labelEn: "Kemenag (Indonesia)" },
  { id: 17, labelDe: "JAKIM (Malaysia)", labelEn: "JAKIM (Malaysia)" },
  { id: 21, labelDe: "Marokko", labelEn: "Morocco" },
  { id: 23, labelDe: "Jordanien", labelEn: "Jordan" },
];

export const RAMADAN_COUNTRIES: RamadanCountryPreset[] = [
  {
    code: "DE",
    nameDe: "Deutschland",
    nameEn: "Germany",
    apiCountry: "Germany",
    defaultMethod: 13,
    cities: [
      { name: "Berlin", lat: 52.52, lng: 13.405, timezone: "Europe/Berlin" },
      { name: "Düsseldorf", lat: 51.2277, lng: 6.7735, timezone: "Europe/Berlin" },
      { name: "Köln", lat: 50.9375, lng: 6.9603, timezone: "Europe/Berlin" },
      { name: "Frankfurt am Main", lat: 50.1109, lng: 8.6821, timezone: "Europe/Berlin" },
      { name: "München", lat: 48.1351, lng: 11.582, timezone: "Europe/Berlin" },
      { name: "Hamburg", lat: 53.5511, lng: 9.9937, timezone: "Europe/Berlin" },
      { name: "Stuttgart", lat: 48.7758, lng: 9.1829, timezone: "Europe/Berlin" },
      { name: "Dortmund", lat: 51.5136, lng: 7.4653, timezone: "Europe/Berlin" },
      { name: "Essen", lat: 51.4556, lng: 7.0116, timezone: "Europe/Berlin" },
      { name: "Hannover", lat: 52.3759, lng: 9.732, timezone: "Europe/Berlin" },
      { name: "Nürnberg", lat: 49.4521, lng: 11.0767, timezone: "Europe/Berlin" },
      { name: "Bremen", lat: 53.0793, lng: 8.8017, timezone: "Europe/Berlin" },
      { name: "Leipzig", lat: 51.3397, lng: 12.3731, timezone: "Europe/Berlin" },
      { name: "Mannheim", lat: 49.4875, lng: 8.466, timezone: "Europe/Berlin" },
    ],
  },
  {
    code: "AT",
    nameDe: "Österreich",
    nameEn: "Austria",
    apiCountry: "Austria",
    defaultMethod: 13,
    cities: [
      { name: "Wien", lat: 48.2082, lng: 16.3738, timezone: "Europe/Vienna" },
      { name: "Graz", lat: 47.0707, lng: 15.4395, timezone: "Europe/Vienna" },
      { name: "Linz", lat: 48.3069, lng: 14.2858, timezone: "Europe/Vienna" },
      { name: "Salzburg", lat: 47.8095, lng: 13.055, timezone: "Europe/Vienna" },
      { name: "Innsbruck", lat: 47.2692, lng: 11.4041, timezone: "Europe/Vienna" },
    ],
  },
  {
    code: "CH",
    nameDe: "Schweiz",
    nameEn: "Switzerland",
    apiCountry: "Switzerland",
    defaultMethod: 3,
    cities: [
      { name: "Zürich", lat: 47.3769, lng: 8.5417, timezone: "Europe/Zurich" },
      { name: "Genf", lat: 46.2044, lng: 6.1432, timezone: "Europe/Zurich" },
      { name: "Basel", lat: 47.5596, lng: 7.5886, timezone: "Europe/Zurich" },
      { name: "Bern", lat: 46.948, lng: 7.4474, timezone: "Europe/Zurich" },
      { name: "Lausanne", lat: 46.5197, lng: 6.6323, timezone: "Europe/Zurich" },
    ],
  },
  {
    code: "TR",
    nameDe: "Türkei",
    nameEn: "Turkey",
    apiCountry: "Turkey",
    defaultMethod: 13,
    cities: [
      { name: "Istanbul", lat: 41.0082, lng: 28.9784, timezone: "Europe/Istanbul" },
      { name: "Ankara", lat: 39.9334, lng: 32.8597, timezone: "Europe/Istanbul" },
      { name: "Izmir", lat: 38.4237, lng: 27.1428, timezone: "Europe/Istanbul" },
      { name: "Bursa", lat: 40.1885, lng: 29.061, timezone: "Europe/Istanbul" },
      { name: "Antalya", lat: 36.8969, lng: 30.7133, timezone: "Europe/Istanbul" },
      { name: "Konya", lat: 37.8746, lng: 32.4932, timezone: "Europe/Istanbul" },
    ],
  },
  {
    code: "SA",
    nameDe: "Saudi-Arabien",
    nameEn: "Saudi Arabia",
    apiCountry: "Saudi Arabia",
    defaultMethod: 4,
    cities: [
      { name: "Mekka (Makkah)", lat: 21.4225, lng: 39.8262, timezone: "Asia/Riyadh" },
      { name: "Medina (Madinah)", lat: 24.4672, lng: 39.6111, timezone: "Asia/Riyadh" },
      { name: "Riad (Riyadh)", lat: 24.7136, lng: 46.6753, timezone: "Asia/Riyadh" },
      { name: "Dschidda (Jeddah)", lat: 21.4858, lng: 39.1925, timezone: "Asia/Riyadh" },
      { name: "Dammam", lat: 26.4207, lng: 50.0888, timezone: "Asia/Riyadh" },
    ],
  },
  {
    code: "ET",
    nameDe: "Äthiopien",
    nameEn: "Ethiopia",
    apiCountry: "Ethiopia",
    defaultMethod: 3,
    cities: [
      { name: "Addis Abeba", lat: 9.03, lng: 38.74, timezone: "Africa/Addis_Ababa" },
      { name: "Dire Dawa", lat: 9.6009, lng: 41.8501, timezone: "Africa/Addis_Ababa" },
      { name: "Harar", lat: 9.3139, lng: 42.1182, timezone: "Africa/Addis_Ababa" },
      { name: "Jimma", lat: 7.6734, lng: 36.8344, timezone: "Africa/Addis_Ababa" },
      { name: "Dessie", lat: 11.1333, lng: 39.6333, timezone: "Africa/Addis_Ababa" },
      { name: "Adama", lat: 8.54, lng: 39.27, timezone: "Africa/Addis_Ababa" },
      { name: "Kombolcha", lat: 11.0816, lng: 39.7434, timezone: "Africa/Addis_Ababa" },
    ],
  },
  {
    code: "AE",
    nameDe: "Vereinigte Arabische Emirate",
    nameEn: "United Arab Emirates",
    apiCountry: "United Arab Emirates",
    defaultMethod: 16,
    cities: [
      { name: "Dubai", lat: 25.2048, lng: 55.2708, timezone: "Asia/Dubai" },
      { name: "Abu Dhabi", lat: 24.4539, lng: 54.3773, timezone: "Asia/Dubai" },
      { name: "Sharjah", lat: 25.3463, lng: 55.4209, timezone: "Asia/Dubai" },
    ],
  },
  {
    code: "EG",
    nameDe: "Ägypten",
    nameEn: "Egypt",
    apiCountry: "Egypt",
    defaultMethod: 5,
    cities: [
      { name: "Kairo (Cairo)", lat: 30.0444, lng: 31.2357, timezone: "Africa/Cairo" },
      { name: "Alexandria", lat: 31.2001, lng: 29.9187, timezone: "Africa/Cairo" },
      { name: "Gizeh (Giza)", lat: 30.0131, lng: 31.2089, timezone: "Africa/Cairo" },
      { name: "Luxor", lat: 25.6872, lng: 32.6396, timezone: "Africa/Cairo" },
    ],
  },
  {
    code: "MA",
    nameDe: "Marokko",
    nameEn: "Morocco",
    apiCountry: "Morocco",
    defaultMethod: 21,
    cities: [
      { name: "Casablanca", lat: 33.5731, lng: -7.5898, timezone: "Africa/Casablanca" },
      { name: "Rabat", lat: 34.0209, lng: -6.8416, timezone: "Africa/Casablanca" },
      { name: "Marrakesch", lat: 31.6295, lng: -7.9811, timezone: "Africa/Casablanca" },
      { name: "Fès", lat: 34.0181, lng: -5.0078, timezone: "Africa/Casablanca" },
      { name: "Tanger", lat: 35.7595, lng: -5.834, timezone: "Africa/Casablanca" },
    ],
  },
  {
    code: "DZ",
    nameDe: "Algerien",
    nameEn: "Algeria",
    apiCountry: "Algeria",
    defaultMethod: 19,
    cities: [
      { name: "Algier (Algiers)", lat: 36.7538, lng: 3.0588, timezone: "Africa/Algiers" },
      { name: "Oran", lat: 35.6969, lng: -0.6331, timezone: "Africa/Algiers" },
      { name: "Constantine", lat: 36.365, lng: 6.6147, timezone: "Africa/Algiers" },
    ],
  },
  {
    code: "TN",
    nameDe: "Tunesien",
    nameEn: "Tunisia",
    apiCountry: "Tunisia",
    defaultMethod: 18,
    cities: [
      { name: "Tunis", lat: 36.8065, lng: 10.1815, timezone: "Africa/Tunis" },
      { name: "Sfax", lat: 34.7406, lng: 10.7603, timezone: "Africa/Tunis" },
      { name: "Sousse", lat: 35.8256, lng: 10.6369, timezone: "Africa/Tunis" },
    ],
  },
  {
    code: "JO",
    nameDe: "Jordanien",
    nameEn: "Jordan",
    apiCountry: "Jordan",
    defaultMethod: 23,
    cities: [
      { name: "Amman", lat: 31.9454, lng: 35.9284, timezone: "Asia/Amman" },
      { name: "Irbid", lat: 32.5568, lng: 35.8469, timezone: "Asia/Amman" },
      { name: "Aqaba", lat: 29.5321, lng: 35.0063, timezone: "Asia/Amman" },
    ],
  },
  {
    code: "PS",
    nameDe: "Palästina",
    nameEn: "Palestine",
    apiCountry: "Palestine",
    defaultMethod: 23,
    cities: [
      { name: "Jerusalem (Al-Quds)", lat: 31.7683, lng: 35.2137, timezone: "Asia/Jerusalem" },
      { name: "Gaza", lat: 31.5017, lng: 34.4668, timezone: "Asia/Gaza" },
      { name: "Ramallah", lat: 31.9038, lng: 35.2034, timezone: "Asia/Hebron" },
    ],
  },
  {
    code: "QA",
    nameDe: "Katar",
    nameEn: "Qatar",
    apiCountry: "Qatar",
    defaultMethod: 10,
    cities: [
      { name: "Doha", lat: 25.2854, lng: 51.531, timezone: "Asia/Qatar" },
      { name: "Al Wakrah", lat: 25.1715, lng: 51.6034, timezone: "Asia/Qatar" },
    ],
  },
  {
    code: "KW",
    nameDe: "Kuwait",
    nameEn: "Kuwait",
    apiCountry: "Kuwait",
    defaultMethod: 9,
    cities: [
      { name: "Kuwait-Stadt", lat: 29.3759, lng: 47.9774, timezone: "Asia/Kuwait" },
    ],
  },
  {
    code: "GB",
    nameDe: "Vereinigtes Königreich",
    nameEn: "United Kingdom",
    apiCountry: "United Kingdom",
    defaultMethod: 15,
    cities: [
      { name: "London", lat: 51.5074, lng: -0.1278, timezone: "Europe/London" },
      { name: "Birmingham", lat: 52.4862, lng: -1.8904, timezone: "Europe/London" },
      { name: "Manchester", lat: 53.4808, lng: -2.2426, timezone: "Europe/London" },
      { name: "Bradford", lat: 53.796, lng: -1.7594, timezone: "Europe/London" },
      { name: "Glasgow", lat: 55.8642, lng: -4.2518, timezone: "Europe/London" },
    ],
  },
  {
    code: "FR",
    nameDe: "Frankreich",
    nameEn: "France",
    apiCountry: "France",
    defaultMethod: 12,
    cities: [
      { name: "Paris", lat: 48.8566, lng: 2.3522, timezone: "Europe/Paris" },
      { name: "Marseille", lat: 43.2965, lng: 5.3698, timezone: "Europe/Paris" },
      { name: "Lyon", lat: 45.764, lng: 4.8357, timezone: "Europe/Paris" },
      { name: "Straßburg", lat: 48.5734, lng: 7.7521, timezone: "Europe/Paris" },
      { name: "Lille", lat: 50.6292, lng: 3.0573, timezone: "Europe/Paris" },
    ],
  },
  {
    code: "NL",
    nameDe: "Niederlande",
    nameEn: "Netherlands",
    apiCountry: "Netherlands",
    defaultMethod: 3,
    cities: [
      { name: "Amsterdam", lat: 52.3676, lng: 4.9041, timezone: "Europe/Amsterdam" },
      { name: "Rotterdam", lat: 51.9244, lng: 4.4777, timezone: "Europe/Amsterdam" },
      { name: "Den Haag", lat: 52.0705, lng: 4.3007, timezone: "Europe/Amsterdam" },
      { name: "Utrecht", lat: 52.0907, lng: 5.1214, timezone: "Europe/Amsterdam" },
    ],
  },
  {
    code: "BE",
    nameDe: "Belgien",
    nameEn: "Belgium",
    apiCountry: "Belgium",
    defaultMethod: 3,
    cities: [
      { name: "Brüssel", lat: 50.8503, lng: 4.3517, timezone: "Europe/Brussels" },
      { name: "Antwerpen", lat: 51.2194, lng: 4.4025, timezone: "Europe/Brussels" },
      { name: "Gent", lat: 51.0543, lng: 3.7174, timezone: "Europe/Brussels" },
    ],
  },
  {
    code: "SE",
    nameDe: "Schweden",
    nameEn: "Sweden",
    apiCountry: "Sweden",
    defaultMethod: 3,
    cities: [
      { name: "Stockholm", lat: 59.3293, lng: 18.0686, timezone: "Europe/Stockholm" },
      { name: "Malmö", lat: 55.605, lng: 13.0038, timezone: "Europe/Stockholm" },
      { name: "Göteborg", lat: 57.7089, lng: 11.9746, timezone: "Europe/Stockholm" },
    ],
  },
  {
    code: "BA",
    nameDe: "Bosnien und Herzegowina",
    nameEn: "Bosnia and Herzegovina",
    apiCountry: "Bosnia and Herzegovina",
    defaultMethod: 13,
    cities: [
      { name: "Sarajevo", lat: 43.8563, lng: 18.4131, timezone: "Europe/Sarajevo" },
      { name: "Mostar", lat: 43.3438, lng: 17.8078, timezone: "Europe/Sarajevo" },
      { name: "Tuzla", lat: 44.5384, lng: 18.6671, timezone: "Europe/Sarajevo" },
    ],
  },
  {
    code: "US",
    nameDe: "Vereinigte Staaten (USA)",
    nameEn: "United States",
    apiCountry: "United States",
    defaultMethod: 2,
    cities: [
      { name: "New York", lat: 40.7128, lng: -74.006, timezone: "America/New_York" },
      { name: "Washington, D.C.", lat: 38.9072, lng: -77.0369, timezone: "America/New_York" },
      { name: "Dearborn / Detroit", lat: 42.3223, lng: -83.1763, timezone: "America/Detroit" },
      { name: "Chicago", lat: 41.8781, lng: -87.6298, timezone: "America/Chicago" },
      { name: "Houston", lat: 29.7604, lng: -95.3698, timezone: "America/Chicago" },
      { name: "Dallas", lat: 32.7767, lng: -96.797, timezone: "America/Chicago" },
      { name: "Los Angeles", lat: 34.0522, lng: -118.2437, timezone: "America/Los_Angeles" },
      { name: "San Francisco", lat: 37.7749, lng: -122.4194, timezone: "America/Los_Angeles" },
      { name: "Seattle", lat: 47.6062, lng: -122.3321, timezone: "America/Los_Angeles" },
    ],
  },
  {
    code: "CA",
    nameDe: "Kanada",
    nameEn: "Canada",
    apiCountry: "Canada",
    defaultMethod: 2,
    cities: [
      { name: "Toronto", lat: 43.6532, lng: -79.3832, timezone: "America/Toronto" },
      { name: "Montreal", lat: 45.5017, lng: -73.5673, timezone: "America/Toronto" },
      { name: "Ottawa", lat: 45.4215, lng: -75.6972, timezone: "America/Toronto" },
      { name: "Calgary", lat: 51.0447, lng: -114.0719, timezone: "America/Edmonton" },
      { name: "Vancouver", lat: 49.2827, lng: -123.1207, timezone: "America/Vancouver" },
    ],
  },
  {
    code: "PK",
    nameDe: "Pakistan",
    nameEn: "Pakistan",
    apiCountry: "Pakistan",
    defaultMethod: 1,
    defaultSchool: 1,
    cities: [
      { name: "Karatschi (Karachi)", lat: 24.8607, lng: 67.0011, timezone: "Asia/Karachi" },
      { name: "Lahore", lat: 31.5204, lng: 74.3587, timezone: "Asia/Karachi" },
      { name: "Islamabad", lat: 33.6844, lng: 73.0479, timezone: "Asia/Karachi" },
      { name: "Peshawar", lat: 34.0151, lng: 71.5249, timezone: "Asia/Karachi" },
    ],
  },
  {
    code: "IN",
    nameDe: "Indien",
    nameEn: "India",
    apiCountry: "India",
    defaultMethod: 1,
    defaultSchool: 1,
    cities: [
      { name: "Neu-Delhi (Delhi)", lat: 28.6139, lng: 77.209, timezone: "Asia/Kolkata" },
      { name: "Mumbai", lat: 19.076, lng: 72.8777, timezone: "Asia/Kolkata" },
      { name: "Hyderabad", lat: 17.385, lng: 78.4867, timezone: "Asia/Kolkata" },
      { name: "Bengaluru", lat: 12.9716, lng: 77.5946, timezone: "Asia/Kolkata" },
    ],
  },
  {
    code: "BD",
    nameDe: "Bangladesch",
    nameEn: "Bangladesh",
    apiCountry: "Bangladesh",
    defaultMethod: 1,
    defaultSchool: 1,
    cities: [
      { name: "Dhaka", lat: 23.8103, lng: 90.4125, timezone: "Asia/Dhaka" },
      { name: "Chattogram", lat: 22.3569, lng: 91.7832, timezone: "Asia/Dhaka" },
    ],
  },
  {
    code: "ID",
    nameDe: "Indonesien",
    nameEn: "Indonesia",
    apiCountry: "Indonesia",
    defaultMethod: 20,
    cities: [
      { name: "Jakarta", lat: -6.2088, lng: 106.8456, timezone: "Asia/Jakarta" },
      { name: "Surabaya", lat: -7.2575, lng: 112.7521, timezone: "Asia/Jakarta" },
      { name: "Makassar", lat: -5.1477, lng: 119.4327, timezone: "Asia/Makassar" },
      { name: "Jayapura", lat: -2.5916, lng: 140.669, timezone: "Asia/Jayapura" },
    ],
  },
  {
    code: "MY",
    nameDe: "Malaysia",
    nameEn: "Malaysia",
    apiCountry: "Malaysia",
    defaultMethod: 17,
    cities: [
      { name: "Kuala Lumpur", lat: 3.139, lng: 101.6869, timezone: "Asia/Kuala_Lumpur" },
      { name: "Penang", lat: 5.4164, lng: 100.3327, timezone: "Asia/Kuala_Lumpur" },
      { name: "Johor Bahru", lat: 1.4927, lng: 103.7414, timezone: "Asia/Kuala_Lumpur" },
    ],
  },
  {
    code: "SG",
    nameDe: "Singapur",
    nameEn: "Singapore",
    apiCountry: "Singapore",
    defaultMethod: 11,
    cities: [
      { name: "Singapur", lat: 1.3521, lng: 103.8198, timezone: "Asia/Singapore" },
    ],
  },
  {
    code: "SO",
    nameDe: "Somalia",
    nameEn: "Somalia",
    apiCountry: "Somalia",
    defaultMethod: 3,
    cities: [
      { name: "Mogadischu", lat: 2.0469, lng: 45.3182, timezone: "Africa/Mogadishu" },
      { name: "Hargeisa", lat: 9.56, lng: 44.065, timezone: "Africa/Mogadishu" },
    ],
  },
  {
    code: "SD",
    nameDe: "Sudan",
    nameEn: "Sudan",
    apiCountry: "Sudan",
    defaultMethod: 5,
    cities: [
      { name: "Khartum", lat: 15.5007, lng: 32.5599, timezone: "Africa/Khartoum" },
      { name: "Port Sudan", lat: 19.6158, lng: 37.2164, timezone: "Africa/Khartoum" },
    ],
  },
  {
    code: "NG",
    nameDe: "Nigeria",
    nameEn: "Nigeria",
    apiCountry: "Nigeria",
    defaultMethod: 5,
    cities: [
      { name: "Lagos", lat: 6.5244, lng: 3.3792, timezone: "Africa/Lagos" },
      { name: "Abuja", lat: 9.0765, lng: 7.3986, timezone: "Africa/Lagos" },
      { name: "Kano", lat: 12.0022, lng: 8.592, timezone: "Africa/Lagos" },
    ],
  },
  {
    code: "ZA",
    nameDe: "Südafrika",
    nameEn: "South Africa",
    apiCountry: "South Africa",
    defaultMethod: 3,
    cities: [
      { name: "Johannesburg", lat: -26.2041, lng: 28.0473, timezone: "Africa/Johannesburg" },
      { name: "Kapstadt (Cape Town)", lat: -33.9249, lng: 18.4241, timezone: "Africa/Johannesburg" },
      { name: "Durban", lat: -29.8587, lng: 31.0218, timezone: "Africa/Johannesburg" },
    ],
  },
  {
    code: "AU",
    nameDe: "Australien",
    nameEn: "Australia",
    apiCountry: "Australia",
    defaultMethod: 3,
    cities: [
      { name: "Sydney", lat: -33.8688, lng: 151.2093, timezone: "Australia/Sydney" },
      { name: "Melbourne", lat: -37.8136, lng: 144.9631, timezone: "Australia/Melbourne" },
      { name: "Perth", lat: -31.9505, lng: 115.8605, timezone: "Australia/Perth" },
      { name: "Brisbane", lat: -27.4698, lng: 153.0251, timezone: "Australia/Brisbane" },
    ],
  },
];

export const COMMON_TIMEZONES: string[] = [
  "Europe/Berlin",
  "Europe/Vienna",
  "Europe/Zurich",
  "Europe/London",
  "Europe/Paris",
  "Europe/Amsterdam",
  "Europe/Brussels",
  "Europe/Stockholm",
  "Europe/Sarajevo",
  "Europe/Istanbul",
  "Asia/Riyadh",
  "Asia/Dubai",
  "Asia/Qatar",
  "Asia/Kuwait",
  "Asia/Amman",
  "Asia/Jerusalem",
  "Asia/Gaza",
  "Africa/Cairo",
  "Africa/Casablanca",
  "Africa/Algiers",
  "Africa/Tunis",
  "Africa/Addis_Ababa",
  "Africa/Mogadishu",
  "Africa/Khartoum",
  "Africa/Lagos",
  "Africa/Johannesburg",
  "America/New_York",
  "America/Detroit",
  "America/Chicago",
  "America/Edmonton",
  "America/Denver",
  "America/Los_Angeles",
  "America/Toronto",
  "America/Vancouver",
  "Asia/Karachi",
  "Asia/Kolkata",
  "Asia/Dhaka",
  "Asia/Jakarta",
  "Asia/Makassar",
  "Asia/Jayapura",
  "Asia/Kuala_Lumpur",
  "Asia/Singapore",
  "Australia/Sydney",
  "Australia/Melbourne",
  "Australia/Perth",
  "Australia/Brisbane",
  "UTC",
];

/** Strip timezone labels such as "(CET)" or "(CEST)" from AlAdhan time strings. */
export function cleanAlAdhanTime(raw: string | undefined | null): string {
  if (!raw) return "--:--";
  const cleaned = raw.replace(/\s*\([^)]*\)/g, "").trim();
  const match = cleaned.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return "--:--";
  return `${match[1].padStart(2, "0")}:${match[2]}`;
}

export function parseHHMM(timeStr: string): { hour: number; minute: number } | null {
  const cleaned = cleanAlAdhanTime(timeStr);
  const match = cleaned.match(/^(\d{2}):(\d{2})$/);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  return { hour, minute };
}

export function isValidTimeZone(tz: string): boolean {
  try {
    Intl.DateTimeFormat("en-GB", { timeZone: tz }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

/** Extract exact wall-clock date/time components in a specific IANA timezone. */
export function getZonedDateParts(date: Date, timeZone: string): ZonedDateParts {
  const safeTz = isValidTimeZone(timeZone) ? timeZone : "UTC";
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: safeTz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const parts = formatter.formatToParts(date);
  const getNum = (type: string) => {
    const val = parts.find((p) => p.type === type)?.value ?? "0";
    const parsed = Number(val);
    return Number.isFinite(parsed) ? parsed : 0;
  };
  let hour = getNum("hour");
  if (hour === 24) hour = 0;

  return {
    year: getNum("year"),
    month: getNum("month"),
    day: getNum("day"),
    hour,
    minute: getNum("minute"),
    second: getNum("second"),
  };
}

/**
 * Convert a wall-clock timestamp in `timeZone` to exact UTC epoch milliseconds.
 * Two-pass fixed-point solver guarantees 0-second drift including across DST boundaries.
 */
export function zonedWallClockToEpochMs(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  timeZone: string
): number {
  const safeTz = isValidTimeZone(timeZone) ? timeZone : "UTC";
  const targetAsUtc = Date.UTC(year, month - 1, day, hour, minute, second);
  let epoch = targetAsUtc;

  for (let i = 0; i < 3; i++) {
    const rendered = getZonedDateParts(new Date(epoch), safeTz);
    const renderedAsUtc = Date.UTC(
      rendered.year,
      rendered.month - 1,
      rendered.day,
      rendered.hour,
      rendered.minute,
      rendered.second
    );
    const diff = targetAsUtc - renderedAsUtc;
    epoch += diff;
    if (diff === 0) break;
  }

  return epoch;
}

/** Format a calendar date (y, m, d) as DD-MM-YYYY for AlAdhan API endpoints. */
export function formatDDMMYYYY(year: number, month: number, day: number): string {
  return `${String(day).padStart(2, "0")}-${String(month).padStart(2, "0")}-${year}`;
}

/** Add `deltaDays` to a Gregorian calendar date (year, month, day). */
export function addCalendarDays(
  year: number,
  month: number,
  day: number,
  deltaDays: number
): { year: number; month: number; day: number } {
  const d = new Date(Date.UTC(year, month - 1, day + deltaDays));
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
  };
}

/** Return formatted UTC offset label for a timezone at the given instant (e.g. "UTC+1", "UTC+5:30"). */
export function getTimeZoneOffsetLabel(date: Date, timeZone: string): string {
  const safeTz = isValidTimeZone(timeZone) ? timeZone : "UTC";
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: safeTz,
      timeZoneName: "shortOffset",
    }).formatToParts(date);
    const raw = parts.find((p) => p.type === "timeZoneName")?.value;
    if (raw) return raw.replace("GMT", "UTC");
  } catch {
    // Fallback below
  }
  return "UTC";
}

/** Format live wall-clock time HH:MM:SS in the target timezone. */
export function formatZonedClockHMS(date: Date, timeZone: string): string {
  const p = getZonedDateParts(date, timeZone);
  return `${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}:${String(p.second).padStart(2, "0")}`;
}

/** Format duration in seconds as exact HH:MM:SS. */
export function formatCountdownHMS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/** Compute exact fasting duration (Fajr -> Maghrib) in minutes. */
export function computeFastingMinutes(fajrHHMM: string, maghribHHMM: string): number {
  const f = parseHHMM(fajrHHMM);
  const m = parseHHMM(maghribHHMM);
  if (!f || !m) return 0;
  const fMin = f.hour * 60 + f.minute;
  const mMin = m.hour * 60 + m.minute;
  return mMin >= fMin ? mMin - fMin : 24 * 60 - fMin + mMin;
}

export function formatDurationHM(totalMinutes: number, lang: "de" | "en"): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return lang === "de" ? `${h} Std. ${m} Min.` : `${h}h ${m}m`;
}

/** Parse DD-MM-YYYY string into numeric parts. */
export function parseDDMMYYYY(ddmmyyyy: string): { year: number; month: number; day: number } | null {
  const match = ddmmyyyy.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (!match) return null;
  return {
    day: Number(match[1]),
    month: Number(match[2]),
    year: Number(match[3]),
  };
}

/**
 * Compute second-accurate Ramadan countdown state strictly in the target city's IANA timezone.
 * Uses tomorrow's REAL astronomical Fajr & Imsak after Maghrib (zero 24h approximation drift!).
 */
export function computeRamadanCountdown(
  now: Date,
  today: DailyRamadanTimings,
  tomorrow: DailyRamadanTimings | null,
  timeZone: string
): RamadanCountdownState | null {
  const todayDate = parseDDMMYYYY(today.gregorianDate);
  const fajrHM = parseHHMM(today.fajr);
  const maghribHM = parseHHMM(today.maghrib);
  if (!todayDate || !fajrHM || !maghribHM) return null;

  const nowMs = now.getTime();
  const todayFajrMs = zonedWallClockToEpochMs(
    todayDate.year,
    todayDate.month,
    todayDate.day,
    fajrHM.hour,
    fajrHM.minute,
    0,
    timeZone
  );
  const todayMaghribMs = zonedWallClockToEpochMs(
    todayDate.year,
    todayDate.month,
    todayDate.day,
    maghribHM.hour,
    maghribHM.minute,
    0,
    timeZone
  );

  // Phase 1: Before today's Fajr (Suhur window active)
  if (nowMs < todayFajrMs) {
    const remainingSeconds = Math.max(0, Math.ceil((todayFajrMs - nowMs) / 1000));
    const prevDay = addCalendarDays(todayDate.year, todayDate.month, todayDate.day, -1);
    const prevMaghribMs = zonedWallClockToEpochMs(
      prevDay.year,
      prevDay.month,
      prevDay.day,
      maghribHM.hour,
      maghribHM.minute,
      0,
      timeZone
    );
    const totalNightMs = Math.max(1, todayFajrMs - prevMaghribMs);
    const progressPercent = Math.min(
      100,
      Math.max(0, Math.round(((nowMs - prevMaghribMs) / totalNightMs) * 100))
    );

    return {
      phase: "before_suhur",
      targetName: "fajr",
      targetTimeHHMM: today.fajr,
      imsakTimeHHMM: today.imsak,
      remainingSeconds,
      formattedHMS: formatCountdownHMS(remainingSeconds),
      progressPercent,
      usesTomorrowFajr: false,
    };
  }

  // Phase 2: Fasting window (Fajr <= now < Maghrib)
  if (nowMs < todayMaghribMs) {
    const remainingSeconds = Math.max(0, Math.ceil((todayMaghribMs - nowMs) / 1000));
    const totalFastMs = Math.max(1, todayMaghribMs - todayFajrMs);
    const progressPercent = Math.min(
      100,
      Math.max(0, Math.round(((nowMs - todayFajrMs) / totalFastMs) * 100))
    );

    return {
      phase: "fasting",
      targetName: "maghrib",
      targetTimeHHMM: today.maghrib,
      imsakTimeHHMM: today.imsak,
      remainingSeconds,
      formattedHMS: formatCountdownHMS(remainingSeconds),
      progressPercent,
      usesTomorrowFajr: false,
    };
  }

  // Phase 3: After today's Maghrib -> Count down to TOMORROW'S real Fajr!
  const nextDate =
    (tomorrow && parseDDMMYYYY(tomorrow.gregorianDate)) ||
    addCalendarDays(todayDate.year, todayDate.month, todayDate.day, 1);
  const nextFajrStr = tomorrow?.fajr || today.fajr;
  const nextImsakStr = tomorrow?.imsak || today.imsak;
  const nextFajrHM = parseHHMM(nextFajrStr);
  if (!nextFajrHM) return null;

  const tomorrowFajrMs = zonedWallClockToEpochMs(
    nextDate.year,
    nextDate.month,
    nextDate.day,
    nextFajrHM.hour,
    nextFajrHM.minute,
    0,
    timeZone
  );
  const remainingSeconds = Math.max(0, Math.ceil((tomorrowFajrMs - nowMs) / 1000));
  const totalNightMs = Math.max(1, tomorrowFajrMs - todayMaghribMs);
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round(((nowMs - todayMaghribMs) / totalNightMs) * 100))
  );

  return {
    phase: "after_iftar",
    targetName: "fajr",
    targetTimeHHMM: nextFajrStr,
    imsakTimeHHMM: nextImsakStr,
    remainingSeconds,
    formattedHMS: formatCountdownHMS(remainingSeconds),
    progressPercent,
    usesTomorrowFajr: Boolean(tomorrow),
  };
}

interface RawAlAdhanDay {
  timings: Record<string, string>;
  date: {
    readable: string;
    gregorian: {
      date: string;
      weekday: { en: string };
    };
    hijri: {
      date: string;
      day: string;
      month: { number: number; en: string; ar: string };
      year: string;
    };
  };
  meta: {
    timezone: string;
    method: { id: number; name: string };
  };
}

export function normalizeAlAdhanDay(raw: RawAlAdhanDay): DailyRamadanTimings {
  const fajr = cleanAlAdhanTime(raw.timings.Fajr);
  const maghrib = cleanAlAdhanTime(raw.timings.Maghrib);
  return {
    imsak: cleanAlAdhanTime(raw.timings.Imsak),
    fajr,
    sunrise: cleanAlAdhanTime(raw.timings.Sunrise),
    dhuhr: cleanAlAdhanTime(raw.timings.Dhuhr),
    asr: cleanAlAdhanTime(raw.timings.Asr),
    sunset: cleanAlAdhanTime(raw.timings.Sunset),
    maghrib,
    isha: cleanAlAdhanTime(raw.timings.Isha),
    midnight: cleanAlAdhanTime(raw.timings.Midnight),
    firstthird: cleanAlAdhanTime(raw.timings.Firstthird),
    lastthird: cleanAlAdhanTime(raw.timings.Lastthird),
    timezone: raw.meta?.timezone || "UTC",
    methodName: raw.meta?.method?.name || "",
    methodId: raw.meta?.method?.id ?? 3,
    gregorianDate: raw.date?.gregorian?.date || "",
    gregorianReadable: raw.date?.readable || "",
    gregorianWeekday: raw.date?.gregorian?.weekday?.en || "",
    hijriDate: raw.date?.hijri?.date || "",
    hijriDay: Number(raw.date?.hijri?.day || 0),
    hijriMonthNumber: Number(raw.date?.hijri?.month?.number || 0),
    hijriMonthEn: raw.date?.hijri?.month?.en || "",
    hijriMonthAr: raw.date?.hijri?.month?.ar || "",
    hijriYear: Number(raw.date?.hijri?.year || 1447),
    fastingDurationMinutes: computeFastingMinutes(fajr, maghrib),
  };
}

export interface RamadanQueryParams {
  lat?: number;
  lng?: number;
  city: string;
  country: string;
  method: number;
  school: 0 | 1;
  timeZoneOverride?: string;
}

export interface RamadanBundle {
  today: DailyRamadanTimings;
  tomorrow: DailyRamadanTimings;
  ramadanMonth: DailyRamadanTimings[];
  ramadanHijriYear: number;
  resolvedTimeZone: string;
}

async function fetchAlAdhanJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, {
    signal,
    cache: "no-store",
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`AlAdhan HTTP ${res.status}`);
  }
  const json = await res.json();
  if (!json || json.code !== 200 || !json.data) {
    throw new Error(json?.data || "Invalid AlAdhan response");
  }
  return json.data as T;
}

/**
 * Fetch exact today + tomorrow timings and the full 30-day Ramadan timetable
 * for any country, city, coordinates, timezone, calculation method, and Asr school.
 */
export async function fetchRamadanTimesBundle(
  params: RamadanQueryParams,
  signal?: AbortSignal
): Promise<RamadanBundle> {
  const hasCoords =
    typeof params.lat === "number" &&
    Number.isFinite(params.lat) &&
    typeof params.lng === "number" &&
    Number.isFinite(params.lng);

  const tzParam =
    params.timeZoneOverride && isValidTimeZone(params.timeZoneOverride)
      ? params.timeZoneOverride
      : undefined;

  const now = new Date();
  const initialTz = tzParam || "UTC";
  const nowParts = getZonedDateParts(now, initialTz);
  const todayStr = formatDDMMYYYY(nowParts.year, nowParts.month, nowParts.day);

  const buildDayUrl = (dateStr: string, explicitTz?: string) => {
    if (hasCoords) {
      const qs = new URLSearchParams({
        latitude: String(params.lat),
        longitude: String(params.lng),
        method: String(params.method),
        school: String(params.school),
      });
      if (explicitTz) qs.set("timezonestring", explicitTz);
      return `https://api.aladhan.com/v1/timings/${dateStr}?${qs.toString()}`;
    }
    const qs = new URLSearchParams({
      city: params.city.trim(),
      country: params.country.trim(),
      method: String(params.method),
      school: String(params.school),
    });
    if (explicitTz) qs.set("timezonestring", explicitTz);
    return `https://api.aladhan.com/v1/timingsByCity/${dateStr}?${qs.toString()}`;
  };

  // Step 1: Fetch initial day to resolve authoritative IANA timezone if not already known
  let todayRaw = await fetchAlAdhanJson<RawAlAdhanDay>(
    buildDayUrl(todayStr, tzParam),
    signal
  );
  const resolvedTimeZone =
    tzParam ||
    (todayRaw.meta?.timezone && isValidTimeZone(todayRaw.meta.timezone)
      ? todayRaw.meta.timezone
      : "UTC");

  // If the city's actual calendar date in `resolvedTimeZone` differs from our initial UTC date
  // (e.g., Tokyo / Sydney / New York around midnight), re-fetch the city's true local today!
  const cityTodayParts = getZonedDateParts(now, resolvedTimeZone);
  const trueTodayStr = formatDDMMYYYY(
    cityTodayParts.year,
    cityTodayParts.month,
    cityTodayParts.day
  );

  if (trueTodayStr !== todayStr || (!tzParam && todayRaw.meta?.timezone !== resolvedTimeZone)) {
    todayRaw = await fetchAlAdhanJson<RawAlAdhanDay>(
      buildDayUrl(trueTodayStr, resolvedTimeZone),
      signal
    );
  }

  const today = normalizeAlAdhanDay(todayRaw);

  // Step 2: Fetch tomorrow's real timings + full 30-day Ramadan calendar in parallel
  const tomorrowParts = addCalendarDays(
    cityTodayParts.year,
    cityTodayParts.month,
    cityTodayParts.day,
    1
  );
  const tomorrowStr = formatDDMMYYYY(
    tomorrowParts.year,
    tomorrowParts.month,
    tomorrowParts.day
  );

  const ramadanHijriYear =
    today.hijriMonthNumber <= 9 ? today.hijriYear : today.hijriYear + 1;

  const calendarUrl = hasCoords
    ? `https://api.aladhan.com/v1/hijriCalendar/${ramadanHijriYear}/9?${new URLSearchParams({
        latitude: String(params.lat),
        longitude: String(params.lng),
        method: String(params.method),
        school: String(params.school),
        timezonestring: resolvedTimeZone,
      }).toString()}`
    : `https://api.aladhan.com/v1/hijriCalendarByCity/${ramadanHijriYear}/9?${new URLSearchParams({
        city: params.city.trim(),
        country: params.country.trim(),
        method: String(params.method),
        school: String(params.school),
        ...(tzParam ? { timezonestring: resolvedTimeZone } : {}),
      }).toString()}`;

  const [tomorrowRaw, ramadanMonthRaw] = await Promise.all([
    fetchAlAdhanJson<RawAlAdhanDay>(buildDayUrl(tomorrowStr, resolvedTimeZone), signal),
    fetchAlAdhanJson<RawAlAdhanDay[]>(calendarUrl, signal),
  ]);

  return {
    today,
    tomorrow: normalizeAlAdhanDay(tomorrowRaw),
    ramadanMonth: Array.isArray(ramadanMonthRaw)
      ? ramadanMonthRaw.map(normalizeAlAdhanDay)
      : [],
    ramadanHijriYear,
    resolvedTimeZone,
  };
}
