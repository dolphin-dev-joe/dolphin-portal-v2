import React from "react";
import { Switch, Description, cn } from "@heroui/react";
import FormController from "../form/FormController";
import type { BaseInputProps } from "./types";
import { toEachCapitalize, getFieldError } from "@/utils/common";
import { useFormMode } from "@/contexts/FormModeContext";

interface SwitchInputProps extends BaseInputProps {
  size?: "sm" | "md" | "lg";
  /** Wrapper classes. Defaults to `w-full mt-4` (form field spacing). */
  className?: string;
}

export const SwitchInput: React.FC<SwitchInputProps> = ({
  fieldName,
  fieldLabel,
  requiredMessage,
  isDisabled = false,
  isRequired = false,
  description,
  descriptionClassName,
  hideLabel = false,
  bottomContent,
  additionalRules,
  size = "md",
  className,
}) => {
  const { isShow } = useFormMode();
  const labelText = fieldLabel ?? toEachCapitalize(fieldName);

  return (
    <FormController
      isRequired={isRequired}
      fieldName={fieldName}
      fieldLabel={labelText}
      requiredMessage={requiredMessage}
      defaultValue={false}
      additionalRules={additionalRules}
      render={({ errors, value, name, onChange }) => {
        const fieldError = getFieldError(errors, fieldName);

        return (
          <div className={className ?? "w-full mt-4"}>
            <Switch
              name={name}
              isSelected={!!value}
              onChange={onChange}
              isDisabled={isDisabled || isShow}
              size={size}
            >
              {/* Switch.Content is the clickable SwitchButton: the control must
                  live inside it, otherwise clicking the toggle does nothing. */}
              <Switch.Content>
                <Switch.Control>
                  <Switch.Thumb />
                </Switch.Control>
                <span className={cn(hideLabel && "sr-only")}>{labelText}</span>
              </Switch.Content>
              {description && !hideLabel && (
                <Description className={descriptionClassName}>
                  {description}
                </Description>
              )}
            </Switch>
            {fieldError && (
              <p className="text-sm text-danger mt-1">{fieldError}</p>
            )}
            {bottomContent}
          </div>
        );
      }}
    />
  );
};

export default SwitchInput;
