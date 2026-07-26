type FormInputProps = {
    label: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    placeholder?: string;
};

export default function FormInput(props: FormInputProps) {
    return (
        <div className="mt-4">
            <label>{props.label}</label>
            <input className=" w-full rounded-md border px-3 py-2 focus:outline-none focus:ring"
                value={props.value}
                onChange={(e) => props.onChange(e)}
                placeholder={props.placeholder || ""}
            />
        </div>
    )
}