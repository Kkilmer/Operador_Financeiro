"use client";

import { useFormStatus } from "react-dom";

import { LoadButton } from "@/components/ui/load-button";

type SubmitButtonProps = {
  className?: string;
  label?: string;
  pendingLabel?: string;
  variant?: "brand" | "light" | "dark";
};

export function SubmitButton({
  className = "",
  label = "Salvar lançamento",
  pendingLabel = "Salvando...",
  variant = "brand",
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <LoadButton
      type="submit"
      label={label}
      pendingLabel={pendingLabel}
      loading={pending}
      variant={variant}
      className={className}
    />
  );
}
