export type Recipe = {
    id: number;
    title: string;
    ingredients: string[];
    instructions: string[];
    tags: string[];
    favorite: boolean;
    userId: number | null; // owner; null if it has none
}
