import { useId, useState } from 'react';

interface ComboboxProps {
  label: string;
  value: string;
  options: string[];
  placeholder?: string;
  disabled?: boolean;
  hasError?: boolean;
  emptyHint?: string;
  onChange: (value: string) => void;
  onSelect: (value: string) => void;
}

export default function Combobox({
  label,
  value,
  options,
  placeholder,
  disabled = false,
  hasError = false,
  emptyHint = '未找到匹配项，请从列表中选择',
  onChange,
  onSelect,
}: ComboboxProps) {
  const [open, setOpen] = useState(false);
  const id = useId();

  const filtered = value.trim()
    ? options.filter((o) => o.includes(value.trim()))
    : options;

  const baseClass = `w-full rounded-lg border px-3 py-2.5 text-base text-gray-900 outline-none transition-colors focus:ring-2 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 ${
    hasError
      ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
      : 'border-gray-300 focus:border-teal-600 focus:ring-teal-100'
  }`;

  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        autoComplete="off"
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => !disabled && setOpen(true)}
        onBlur={() => setOpen(false)}
        className={baseClass}
      />
      {open && !disabled && filtered.length > 0 && (
        <ul className="absolute z-10 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
          {filtered.map((option) => (
            <li key={option}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onSelect(option);
                  setOpen(false);
                }}
                className={`block w-full px-3 py-2 text-left text-base hover:bg-teal-50 ${
                  option === value ? 'bg-teal-50 font-medium' : ''
                }`}
              >
                {option}
              </button>
            </li>
          ))}
        </ul>
      )}
      {open && !disabled && filtered.length === 0 && (
        <div className="absolute z-10 mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-500 shadow-lg">
          {emptyHint}
        </div>
      )}
    </div>
  );
}
