import { CURRENCIES } from "../constants/currencies";

interface CurrencySelectProps {
  id: string;
  name: string;
  value: string;
  onChange: (code: string) => void;
  includeNoneOption?: boolean;
}

export function CurrencySelect({
  id,
  name,
  value,
  onChange,
  includeNoneOption = false
}: CurrencySelectProps) {
  return (
    <select
      id={id}
      name={name}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {includeNoneOption && <option value="NONE">Nenhuma (1 linha)</option>}
      {CURRENCIES.map((c) => (
        <option key={c.code} value={c.code}>
          {c.flag} {c.code} — {c.name}
        </option>
      ))}
    </select>
  );
}
