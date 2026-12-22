"use client";

import { useFormStatus } from "react-dom";

import { EncryptButton } from "@/components/ui/encrypt-button";

type SubmitButtonProps = {
  className?: string;
  label?: string;
  pendingLabel?: string;
};

export function SubmitButton({
  className = "",
  label = "Salvar lançamento",
  pendingLabel = "Salvando...",
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <EncryptButton
      type="submit"
      label={label}
      pendingLabel={pendingLabel}
      pending={pending}
      variant="brand"
      className={className}
    />
  );
}
