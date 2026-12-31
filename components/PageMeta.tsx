"use client";
import { META } from "@/lib/copy";
import { useI18n } from "./I18nProvider";

/** Tab title and description in the chosen language. React moves both tags into the document head. */
export default function PageMeta({ page }: { page: keyof (typeof META)["en"] }) {
  const { lang } = useI18n();
  const [title, description] = META[lang][page];
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
    </>
  );
}
