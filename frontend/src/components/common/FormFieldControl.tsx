import { type ReactNode, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { OptionSelect, type SelectOption } from '@/components/common/OptionSelect';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

type BaseProps = {
  id: string;
  label: string;
  icon?: ReactNode;
  /** Tells apart the few fields that can be left empty. */
  optional?: boolean;
  required?: boolean;
  message?: string;
  className?: string;
};

type InputControlProps = {
  controlType?: 'input';
  inputType?: React.ComponentProps<'input'>['type'];
  value: string;
  onValueChange: (value: string) => void;
  inputProps?: Omit<
    React.ComponentProps<'input'>,
    'id' | 'value' | 'onChange' | 'type' | 'className' | 'aria-invalid'
  >;
  showPasswordLabel?: string;
  hidePasswordLabel?: string;
};

type TextareaControlProps = {
  controlType: 'textarea';
  value: string;
  onValueChange: (value: string) => void;
  textareaProps?: Omit<
    React.ComponentProps<'textarea'>,
    'id' | 'value' | 'onChange' | 'className' | 'aria-invalid'
  >;
};

type SelectControlProps = {
  controlType: 'select';
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  selectProps?: Omit<
    React.ComponentProps<typeof OptionSelect>,
    'id' | 'options' | 'value' | 'onValueChange' | 'aria-invalid'
  >;
};

type CustomControlProps = {
  controlType: 'custom';
  renderControl: (props: { 'aria-invalid': boolean; id: string }) => ReactNode;
};

type FormFieldControlProps =
  | (BaseProps & InputControlProps)
  | (BaseProps & TextareaControlProps)
  | (BaseProps & SelectControlProps)
  | (BaseProps & CustomControlProps);

export function FormFieldControl(props: FormFieldControlProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const { className, icon, id, label, message, optional, required } = props;
  const { t } = useTranslation();
  const isInvalid = Boolean(message);

  function renderControl() {
    if (props.controlType === 'textarea') {
      return (
        <Textarea
          aria-invalid={isInvalid}
          id={id}
          onChange={(event) => props.onValueChange(event.currentTarget.value)}
          value={props.value}
          {...props.textareaProps}
        />
      );
    }

    if (props.controlType === 'select') {
      return (
        <OptionSelect
          aria-invalid={isInvalid}
          id={id}
          onValueChange={props.onValueChange}
          options={props.options}
          value={props.value}
          {...props.selectProps}
        />
      );
    }

    if (props.controlType === 'custom') {
      return props.renderControl({ 'aria-invalid': isInvalid, id });
    }

    const inputType = props.inputType ?? 'text';

    if (inputType === 'password') {
      const toggleAriaLabel = isPasswordVisible
        ? (props.hidePasswordLabel ?? 'Hide password')
        : (props.showPasswordLabel ?? 'Show password');

      return (
        <div className="relative">
          <Input
            aria-invalid={isInvalid}
            id={id}
            onChange={(event) => props.onValueChange(event.currentTarget.value)}
            type={isPasswordVisible ? 'text' : 'password'}
            value={props.value}
            {...props.inputProps}
          />
          <Button
            aria-label={toggleAriaLabel}
            className="absolute inset-y-0 right-1.5 my-auto"
            onClick={() => setIsPasswordVisible((current) => !current)}
            size="icon-sm"
            type="button"
            variant="ghost"
          >
            {isPasswordVisible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </Button>
        </div>
      );
    }

    return (
      <Input
        aria-invalid={isInvalid}
        id={id}
        onChange={(event) => props.onValueChange(event.currentTarget.value)}
        type={inputType}
        value={props.value}
        {...props.inputProps}
      />
    );
  }

  return (
    <Field className={className} data-invalid={isInvalid}>
      <FieldLabel htmlFor={id}>
        {icon}
        <span>
          {label}
          {required && <span className="sr-only"> *</span>}
          {optional && (
            <span className="font-normal text-muted-foreground"> {t('common.optional')}</span>
          )}
        </span>
      </FieldLabel>
      {renderControl()}
      <FieldError>{message}</FieldError>
    </Field>
  );
}
