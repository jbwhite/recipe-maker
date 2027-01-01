import { useId } from "react";

type FormInputProps = {
    label: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    placeholder?: string;
    hint?: string;
    type?: "text" | "email" | "password";
    autoComplete?: string;
};

export const fieldStyles =
    "mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm placeholder:text-zinc-400 " +
    "focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20";

export default function FormInput(props: FormInputProps) {
    const id = useId();
    return (
        <div>
            <label htmlFor={id} className="text-sm font-medium text-zinc-800">{props.label}</label>
            {props.hint && <span className="ml-2 text-xs text-zinc-500">{props.hint}</span>}
            <input
                id={id}
                type={props.type ?? "text"}
                autoComplete={props.autoComplete}
                className={fieldStyles}
                value={props.value}
                onChange={props.onChange}
                placeholder={props.placeholder || ""}
            />
        </div>
    )
}
