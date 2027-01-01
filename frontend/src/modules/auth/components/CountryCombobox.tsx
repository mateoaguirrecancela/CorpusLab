import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox';
import { useTranslation } from 'react-i18next';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import { type CountryOption } from '@/modules/auth/types/signup';

type CountryComboboxProps = Readonly<{
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
  id: string;
  value: string;
  options: CountryOption[];
  placeholder?: string;
  onChange: (value: string) => void;
}>;

export function CountryCombobox({ value, options, onChange, ...inputProps }: CountryComboboxProps) {
  const { t } = useTranslation();
  // In Spanish "ñ" is a letter of its own, so "espana" would not find "España".
  const { contains } = ComboboxPrimitive.useFilter({ locale: 'en' });

  return (
    <Combobox
      autoHighlight
      filter={(option: CountryOption, query) =>
        contains(option.label, query) || contains(option.value, query)
      }
      items={options}
      onValueChange={(option) => onChange(option?.value ?? '')}
      value={options.find((option) => option.value === value) ?? null}
    >
      <ComboboxInput {...inputProps} />
      <ComboboxContent>
        <ComboboxEmpty>{t('auth.signup.noCountries')}</ComboboxEmpty>
        <ComboboxList>
          {(option: CountryOption) => (
            <ComboboxItem key={option.value} value={option}>
              {option.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
