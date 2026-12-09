import { useId } from "react";
import { fieldStyles } from "./FormInput";

type TextAreaProps = {
    label: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
    placeholder?: string;
    hint?: string;
    rows?: number;
};

export default function TextArea(props: TextAreaProps) {
    const id = useId();
    return (
        <div>
            <label htmlFor={id} className="text-sm font-medium text-zinc-800">{props.label}</label>
            {props.hint && <span className="ml-2 text-xs text-zinc-500">{props.hint}</span>}
            <textarea
                id={id}
                className={fieldStyles}
                value={props.value}
                onChange={props.onChange}
                placeholder={props.placeholder || ""}
                rows={props.rows || 4}
            />
        </div>
    )
}
