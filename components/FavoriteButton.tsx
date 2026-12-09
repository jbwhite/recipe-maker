type FavoriteButtonProps = {
    favorite: boolean;
    disabled?: boolean;
    onClick: () => void;
};

export default function FavoriteButton({ favorite, disabled, onClick }: FavoriteButtonProps) {
    const label = favorite ? "Remove from favorites" : "Add to favorites";
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            aria-pressed={favorite}
            aria-label={label}
            title={label}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border text-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:opacity-50 ${
                favorite
                    ? "border-amber-300 bg-amber-50 text-amber-500 hover:bg-amber-100"
                    : "border-zinc-300 bg-white text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600"
            }`}
        >
            {favorite ? "★" : "☆"}
        </button>
    );
}
