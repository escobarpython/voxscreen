import { useMemo } from "react";
import type { Language } from "@/lib/i18n";
import type { IcuAnalysis, IcuId } from "@/lib/nlp/icu";
import { resultMarkup } from "./resultMarkup";

/** Where each name sits in the 1200 x 900 drawing. */
const LABEL_AT: Record<IcuId, [x: number, y: number]> = {
  cupboard: [410, 60], window: [1030, 60], outside: [1040, 260], mother: [850, 276], cookies: [400, 262], boy: [690, 226],
  dishes: [752, 424], sink: [784, 540], falling: [690, 612], stool: [592, 712], girl: [330, 700], water: [766, 838],
};

type Props = { icu: IcuAnalysis; lang: Language; copy: { cited: string; outlined: string; key: string } };

/**
 * The kitchen after the test: what the speech mentioned is in colour with its name, the rest of the 12 elements is an outline.
 * Phones have no room for the names, so there each one is a number that the list under the picture explains.
 */
export default function ResultScene({ icu, lang, copy }: Props) {
  const ids = icu.mentioned.map((item) => item.id);
  const markup = useMemo(() => resultMarkup(icu.mentioned.map((item) => item.id)), [icu]);
  const names = (items: IcuAnalysis["mentioned"]) => items.map((item) => item.label[lang].split(" / ")[0]).join(", ");
  const label = [ids.length && `${copy.cited}: ${names(icu.mentioned)}.`, icu.missed.length && `${copy.outlined}: ${names(icu.missed)}.`].filter(Boolean).join(" ");
  return (
    <div className="result-scene screen-only">
      <figure role="img" aria-label={label}>
        <div dangerouslySetInnerHTML={{ __html: markup }} />
        {icu.mentioned.map((item, i) => (
          <span key={item.id} className="scene-label" data-for={item.id} style={{ left: `${LABEL_AT[item.id][0] / 12}%`, top: `${LABEL_AT[item.id][1] / 9}%` }}>
            <span className="label-name">{item.label[lang].split(" / ")[0]}</span>
            <span className="label-number">{i + 1}</span>
          </span>
        ))}
      </figure>
      {ids.length > 0 && (
        <ol className="scene-list" aria-label={copy.cited}>
          {icu.mentioned.map((item, i) => (
            <li key={item.id}>
              <span className="label-number">{i + 1}</span> {item.label[lang].split(" / ")[0]}
            </li>
          ))}
        </ol>
      )}
      <p className="fine">{copy.key}</p>
    </div>
  );
}
