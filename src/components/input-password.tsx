"use client";

import { useState } from "react";
import { EyeIcon, EyeOffIcon, LockIcon } from "./icons";
import InputText, { type InputTextProps } from "./input-text";

// Same as InputText, but the eye button picks the type. Label defaults to "Password"
type InputPasswordProps = Omit<InputTextProps, "type" | "icon" | "endContent" | "label"> & {
  label?: string;
};

export default function InputPassword({ label = "Password", disabled, ...props }: InputPasswordProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <InputText
      label={label}
      type={isVisible ? "text" : "password"}
      autoComplete="current-password"
      disabled={disabled}
      icon={<LockIcon />}
      endContent={
        <button
          type="button"
          onClick={() => setIsVisible((visible) => !visible)}
          disabled={disabled}
          aria-label={isVisible ? "Hide password" : "Show password"}
          aria-pressed={isVisible}
          className="cursor-pointer text-base-content/70 hover:text-base-content disabled:cursor-not-allowed"
        >
          {isVisible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      }
      {...props}
    />
  );
}
