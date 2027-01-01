"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Recipe } from "@/types/recipe";
import { defaultLayout, FONT_SIZES, fitPages, PAGE_WIDTH, type PrintFit, type PrintLayout } from "@/lib/printLayout";
import { buttonStyles } from "./button";

const layouts: { value: PrintLayout; label: string }[] = [
    { value: "two", label: "2 columns" },
    { value: "one", label: "1 column" },
];

// Measures the rendered recipe in each layout and font size. It changes the element
// directly and restores it before the browser paints, so nothing flickers.
function measure(sheet: HTMLElement): Record<PrintLayout, PrintFit> {
    const { layout } = sheet.dataset;
    const { fontSize } = sheet.style;
    const fit = (value: PrintLayout) => {
        sheet.dataset.layout = value;
        return fitPages(size => {
            sheet.style.fontSize = `${size}pt`;
            return sheet.scrollHeight;
        });
    };
    const fits = { two: fit("two"), one: fit("one") };
    sheet.dataset.layout = layout;
    sheet.style.fontSize = fontSize;
    return fits;
}

// Print preview. The sheet has the printed page's width, and its spacing is in `em`, so
// the font size scales the whole recipe. Everything else is hidden when printing.
export default function PrintRecipe({ recipe }: { recipe: Recipe }) {
    const sheetRef = useRef<HTMLElement>(null);
    const [fits, setFits] = useState<Record<PrintLayout, PrintFit> | null>(null);
    const [chosen, setChosen] = useState<PrintLayout | null>(null);

    const layout = chosen ?? (fits ? defaultLayout(fits) : "two");
    const fit = fits?.[layout];

    // Text heights are only right once the web font has loaded.
    useEffect(() => {
        let cancelled = false;
        Promise.resolve(document.fonts?.ready).then(() => {
            if (!cancelled && sheetRef.current) setFits(measure(sheetRef.current));
        });
        return () => { cancelled = true; };
    }, [recipe]);

    return (
        <div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
                <Link href={`/recipes/${recipe.id}`} className="text-sm text-zinc-500 hover:text-zinc-900">
                    ← Back to recipe
                </Link>
                <div className="flex flex-wrap items-center gap-3">
                    {fit && (
                        <p className="text-sm text-zinc-500" aria-live="polite">
                            {fit.pages === 1 ? "Fits on 1 page" : `About ${fit.pages} pages`}
                        </p>
                    )}
                    <div role="group" aria-label="Layout" className="flex rounded-lg border border-zinc-300 bg-white p-0.5">
                        {layouts.map(({ value, label }) => (
                            <button
                                key={value}
                                type="button"
                                aria-pressed={layout === value}
                                onClick={() => setChosen(value)}
                                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                                    layout === value ? "bg-blue-50 text-blue-700" : "text-zinc-600 hover:bg-zinc-100"
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                    <button type="button" onClick={() => window.print()} className={buttonStyles.primary}>
                        Print or save as PDF
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto print:overflow-visible">
                <div className="mx-auto w-fit border border-zinc-200 bg-white p-[0.5in] shadow-sm print:border-0 print:p-0 print:shadow-none">
                    <article
                        ref={sheetRef}
                        data-layout={layout}
                        style={{ width: PAGE_WIDTH, fontSize: `${fit?.fontSize ?? FONT_SIZES[0]}pt` }}
                        className="group/sheet leading-[1.45] text-black"
                    >
                        <h1 className="border-b border-zinc-400 pb-[0.4em] text-[1.9em] font-semibold leading-tight tracking-tight">
                            {recipe.title}
                        </h1>
                        <div className="mt-[1.4em] grid gap-[1.6em] group-data-[layout=two]/sheet:grid-cols-[1fr_2fr] group-data-[layout=two]/sheet:gap-[2.2em]">
                            <section className="min-w-0">
                                <h2 className="break-after-avoid text-[1.15em] font-semibold">Ingredients</h2>
                                <ul className="mt-[0.6em] list-disc space-y-[0.35em] pl-[1.2em]">
                                    {recipe.ingredients.map((ingredient, i) => (
                                        <li key={i} className="break-inside-avoid wrap-anywhere">{ingredient}</li>
                                    ))}
                                </ul>
                            </section>
                            <section className="min-w-0">
                                <h2 className="break-after-avoid text-[1.15em] font-semibold">Instructions</h2>
                                <ol className="mt-[0.6em] list-decimal space-y-[0.6em] pl-[1.7em]">
                                    {recipe.instructions.map((instruction, i) => (
                                        <li key={i} className="break-inside-avoid wrap-anywhere">{instruction}</li>
                                    ))}
                                </ol>
                            </section>
                        </div>
                    </article>
                </div>
            </div>
        </div>
    );
}
