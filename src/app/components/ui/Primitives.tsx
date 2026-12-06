import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
};

export function Button({ variant = "primary", size = "md", className = "", type = "button", ...props }: ButtonProps) {
  return <button type={type} className={`ui-button ui-button--${variant} ui-button--${size} ${className}`.trim()} {...props} />;
}

type CardProps = HTMLAttributes<HTMLElement> & {
  as?: "section" | "article" | "div";
  children: ReactNode;
};

export function Card({ as: Element = "section", className = "", ...props }: CardProps) {
  return <Element className={`ui-card ${className}`.trim()} {...props} />;
}

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
  id: string;
};

export function TextField({ label, hint, error, id, className = "", ...props }: TextFieldProps) {
  const descriptionId = hint || error ? `${id}-description` : undefined;
  return (
    <div className="ui-field">
      <label className="ui-field__label" htmlFor={id}>{label}</label>
      <input
        id={id}
        className={`ui-input ${error ? "ui-input--error" : ""} ${className}`.trim()}
        aria-invalid={error ? true : undefined}
        aria-describedby={descriptionId}
        {...props}
      />
      {error ? <p className="ui-field__error" id={descriptionId}>{error}</p> : hint ? <p className="ui-field__hint" id={descriptionId}>{hint}</p> : null}
    </div>
  );
}
