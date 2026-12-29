import type { ReactNode } from "react";
import {
  cn,
  Description,
  FieldError,
  Label,
  Radio,
  RadioGroup,
} from "@heroui/react";
// import { getFieldError, toEachCapitalize } from "@/";
import FormController from "../form/FormController";
import type { BaseInputProps } from "./types";
import { useFormMode } from "@/contexts/FormModeContext";
import { getFieldError, toEachCapitalize } from "@utils/common";

export interface RadioOption {
  label: string;
  value: string;
  description?: string;
  icon?: ReactNode;
  isDisabled?: boolean;
}

interface RadioInputProps extends BaseInputProps {
  options: RadioOption[];
  /** "default" = standard inline radio list. "card" = each option renders as a selectable card tile. */
  variant?: "default" | "card";
  /** Orientation for default variant only. */
  orientation?: "horizontal" | "vertical";
  /** Number of columns for card variant grid (default 2). */
  cols?: 1 | 2 | 3 | 4;
}

const colsClass: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
};

/** The theme's field border is transparent in light mode, which hides unselected radios. */
const controlBorder = "border-muted group-data-[selected=true]:border-accent";

export const RadioInput: React.FC<RadioInputProps> = ({
  fieldName,
  fieldLabel,
  requiredMessage,
  isRequired = false,
  isDisabled = false,
  description,
  options,
  variant = "default",
  orientation = "horizontal",
  cols = 2,
  additionalRules,
}) => {
  const { isShow } = useFormMode();
  const labelText = fieldLabel ?? toEachCapitalize(fieldName);

  return (
    <FormController
      isRequired={isRequired}
      fieldName={fieldName}
      fieldLabel={labelText}
      requiredMessage={requiredMessage}
      additionalRules={additionalRules}
      render={({ errors, value, onChange }) => {
        const fieldError = getFieldError(errors, fieldName);

        return (
          <div className="mt-4">
            <RadioGroup
              value={value as string}
              onChange={onChange}
              orientation={variant === "card" ? "horizontal" : orientation}
              isRequired={isRequired}
              isDisabled={isDisabled || isShow}
              isInvalid={!!fieldError}
            >
              <Label isRequired={isRequired} isInvalid={!!fieldError}>
                {labelText}
              </Label>

              {description && <Description>{description}</Description>}

              {variant === "card" ? (
                <div className={cn("grid w-full gap-3", colsClass[cols])}>
                  {options.map((option) => (
                    <Radio
                      key={option.value}
                      value={option.value}
                      isDisabled={option.isDisabled}
                      className={cn(
                        "group relative gap-1 rounded-xl border border-border bg-surface p-3.5",
                        "transition-colors duration-150 hover:border-accent/50",
                        "data-[selected=true]:border-accent data-[selected=true]:bg-accent-soft",
                        "has-data-[focus-visible=true]:ring-2 has-data-[focus-visible=true]:ring-focus/40",
                      )}
                    >
                      {/* `static` + `after:inset-0` stretches the click area over the whole card */}
                      <Radio.Content className="static flex w-full flex-col items-start gap-2 pr-7 after:absolute after:inset-0 after:rounded-xl">
                        <Radio.Control
                          className={cn("absolute right-3.5 top-3.5 size-5 rounded-full", controlBorder)}
                        >
                          <Radio.Indicator />
                        </Radio.Control>
                        {option.icon && (
                          <span className="flex size-8 items-center justify-center rounded-lg bg-default text-default-foreground transition-colors group-data-[selected=true]:bg-accent group-data-[selected=true]:text-accent-foreground">
                            {option.icon}
                          </span>
                        )}
                        <Label className="font-semibold">{option.label}</Label>
                      </Radio.Content>
                      {option.description && (
                        <Description className="ps-0">{option.description}</Description>
                      )}
                    </Radio>
                  ))}
                </div>
              ) : (
                options.map((option) => (
                  <Radio
                    key={option.value}
                    value={option.value}
                    isDisabled={option.isDisabled}
                    className="group"
                  >
                    <Radio.Content>
                      <Radio.Control className={controlBorder}>
                        <Radio.Indicator />
                      </Radio.Control>
                      <Label>{option.label}</Label>
                    </Radio.Content>
                    {option.description && (
                      <Description>{option.description}</Description>
                    )}
                  </Radio>
                ))
              )}

              {fieldError && <FieldError>{fieldError}</FieldError>}
            </RadioGroup>
          </div>
        );
      }}
    />
  );
};
