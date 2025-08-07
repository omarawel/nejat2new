
export interface Hadith {
  hadithnumber: number;
  text: string;
  grades: { name: string; grade: string }[];
}

export interface HadithCollection {
  metadata: {
    name: string;
    sections: Record<string, string>;
    section_details: Record<string, {
      hadithnumber_first: number;
      hadithnumber_last: number;
      arabicnumber_first: number;
      arabicnumber_last: number;
    }>
  };
  hadiths: Hadith[];
}

export interface EditionInfo {
    name: string;
    collection: { 
        name: string; 
        hasBooks: boolean; 
        hasSections: boolean;
        total: number;
    }[];
    language: string;
    direction: string;
    author: string | null;
    comments: string;
}
