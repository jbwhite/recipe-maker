type ReactiveButtonProps = {
    text: string;
    formIsValid: boolean;
};

export default function ReactiveButton(props: ReactiveButtonProps) {

    return (
        <div>
            <button type="submit"
                className="rounded-md bg-blue-600 mt-6 mb-1 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
                disabled={!props.formIsValid}>
                {props.text}
            </button>
            <p className="ml-1 h-5 text-sm text-gray-400">
                {!props.formIsValid && "Please fill in all recipe fields."}
            </p>
        </div>
    )
}
