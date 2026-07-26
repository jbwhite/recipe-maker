type TextAreaProps = {
    label: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    placeholder?: string;
    rows?: number;
};

export default function TextArea(props: TextAreaProps) {
    return (
        <div className="mt-4">
            <label>{props.label}</label>
            <textarea className=" w-full rounded-md border px-3 py-2 focus:outline-none focus:ring"
                value={props.value}
                onChange={(e) => props.onChange(e)}
                placeholder={props.placeholder || ""}
                rows={props.rows || 4}
            />
        </div>
    )
}