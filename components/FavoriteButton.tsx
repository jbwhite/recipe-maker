type FavoriteButtonProps = {
    favorite: boolean;
    disabled?: boolean;
    onClick: () => void;
};

export default function FavoriteButton({ favorite, disabled, onClick }: FavoriteButtonProps) {
    return (
        <button onClick={onClick} disabled={disabled} className="min-w-40 rounded-md border bg-yellow-300 px-4 py-2 hover:bg-yellow-200 disabled:opacity-50">
            {favorite ? "★ Favorite" : "☆ Favorite"}
        </button>
    );
}
