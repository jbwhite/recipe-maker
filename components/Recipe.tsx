export type RecipeProps = {
    id: number;
    title: string;
    ingredients: string[];
    instructions: string[];
}

export function Recipe(props: RecipeProps) {
    return(
        <div>
            <h1 className="text-3xl my-12">{props.title}</h1>
            <h2 className="text-2xl mt-6">Ingredients</h2>
            <ul className="list-disc pl-12">
                {props.ingredients.map(ingredient => (
                    <li key={ingredient}>{ingredient}</li>
                ))}
                </ul>
            <h2 className="text-2xl mt-6">Instructions</h2>
            <ol className="list-decimal pl-12">
                {props.instructions.map(instruction => (
                    <li key={instruction}>{instruction}</li>
                ))}
            </ol>
        </div>
    )
}

