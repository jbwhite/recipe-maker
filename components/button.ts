// Shared button class strings, so <Link>s and <button>s look the same.
const base =
    "inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors " +
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 " +
    "disabled:cursor-not-allowed disabled:opacity-50";

export const buttonStyles = {
    primary: `${base} bg-blue-600 text-white hover:bg-blue-700`,
    secondary: `${base} border border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100`,
    danger: `${base} border border-zinc-300 bg-white text-red-600 hover:bg-red-50 hover:border-red-200`,
};
