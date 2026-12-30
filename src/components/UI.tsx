<<<<<<< HEAD
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode
} from "react";

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "secondary" | "danger";
}

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      className={`game-button ${variant} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

interface CardProps {
  title?: string;
  children: ReactNode;
  className?: string;
}

export function Card({
  title,
  children,
  className = ""
}: CardProps) {
  return (
    <section className={`panel ${className}`}>
      {title && (
        <h2 className="panel-title">
          {title}
        </h2>
      )}

      {children}
    </section>
  );
}

export function ProgressBar({
  value,
  max = 100
}: {
  value: number;
  max?: number;
}) {
  const percent = Math.min(
    100,
    Math.max(0, (value / Math.max(1, max)) * 100)
  );

  return (
    <div
      className="progress-track"
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <div
        className="progress-fill"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

export function Badge({
  children
}: {
  children: ReactNode;
}) {
  return (
    <span className="badge">
      {children}
    </span>
  );
}

interface FieldProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function Field({
  label,
  ...props
}: FieldProps) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...props} />
    </label>
  );
=======
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode
} from "react";

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "secondary" | "danger";
}

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      className={`game-button ${variant} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

interface CardProps {
  title?: string;
  children: ReactNode;
  className?: string;
}

export function Card({
  title,
  children,
  className = ""
}: CardProps) {
  return (
    <section className={`panel ${className}`}>
      {title && (
        <h2 className="panel-title">
          {title}
        </h2>
      )}

      {children}
    </section>
  );
}

export function ProgressBar({
  value,
  max = 100
}: {
  value: number;
  max?: number;
}) {
  const percent = Math.min(
    100,
    Math.max(0, (value / Math.max(1, max)) * 100)
  );

  return (
    <div
      className="progress-track"
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <div
        className="progress-fill"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

export function Badge({
  children
}: {
  children: ReactNode;
}) {
  return (
    <span className="badge">
      {children}
    </span>
  );
}

interface FieldProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function Field({
  label,
  ...props
}: FieldProps) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...props} />
    </label>
  );
>>>>>>> e1da214d11e5a6868d234dc112042ef0706eb884
}