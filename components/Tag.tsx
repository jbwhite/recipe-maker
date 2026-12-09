export default function Tag({ label }: { label: string }) {
    return (
        <span className="inline-block rounded-md bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600">
            {label}
        </span>
    );
}
