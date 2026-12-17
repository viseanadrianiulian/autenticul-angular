/**
 * Etapele după care grupăm articolele unei subcategorii. O etapă e o etichetă a articolului
 * (câmpul Tags), scrisă exact ca în `label`. Ordinea de aici e ordinea de pe site.
 * Subcategoriile fără etape au listă simplă de articole.
 */
export interface Stage {
  /** Apare în adresă: ?etapa=trimestrul-2 */
  slug: string;
  /** Eticheta articolului și textul de pe site. */
  label: string;
}

const STAGES: Record<string, Stage[]> = {
  'mama-si-bebe': [
    { slug: 'inainte-de-sarcina', label: 'Înainte de sarcină' },
    { slug: 'trimestrul-1', label: 'Trimestrul 1' },
    { slug: 'trimestrul-2', label: 'Trimestrul 2' },
    { slug: 'trimestrul-3', label: 'Trimestrul 3' },
    { slug: 'nou-nascut', label: 'Nou-născut' },
  ],
};

/** Valoarea din adresă pentru lista completă, fără grupare. */
export const ALL_STAGES = 'toate';

export function stagesFor(subcategorySlug: string | null | undefined): Stage[] {
  return (subcategorySlug && STAGES[subcategorySlug]) || [];
}

/** Etapa cu eticheta dată, căutată în toate subcategoriile (pentru linkurile de pe pagina articolului). */
export function stageByLabel(subcategorySlug: string, label: string): Stage | undefined {
  return stagesFor(subcategorySlug).find((s) => s.label === label);
}
