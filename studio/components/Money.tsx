"use client";

import { cx } from "@/lib/cx";
import { Glide, Roll } from "./details";
import { useCurrency, type Currency } from "@/lib/money";
import styles from "./Money.module.css";

/** A euro price shown in the visitor's chosen currency. */
export function Money({ eur, className }: { eur: number; className?: string }) {
  const { money, currency } = useCurrency();
  return (
    <span className={className} title={currency === "gbp" ? `About ${money(eur)}, converted from €${eur.toLocaleString("en-GB")}` : undefined}>
      <Roll>{money(eur)}</Roll>
    </span>
  );
}

/** A label like "From €500, one-off", converted to the chosen currency. */
export function MoneyLabel({ text, className }: { text: string; className?: string }) {
  const { label } = useCurrency();
  return <span className={className}>{label(text)}</span>;
}

/** € / £ switch. Remembered across the whole site. */
export function CurrencySwitch({ className, dark }: { className?: string; dark?: boolean }) {
  const { currency, setCurrency } = useCurrency();
  const options: { id: Currency; label: string; name: string }[] = [
    { id: "eur", label: "€", name: "Euros" },
    { id: "gbp", label: "£", name: "Pounds" },
  ];
  return (
    <span className={cx(styles.switch, dark && styles.dark, className)} role="group" aria-label="Show prices in">
      <Glide />
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={currency === o.id} aria-label={o.name} data-tip={`Show prices in ${o.name.toLowerCase()}`} onClick={() => setCurrency(o.id)}>
          {o.label}
        </button>
      ))}
    </span>
  );
}
