"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

export function ProfileForm({
  name,
  email,
}: {
  name: string;
  email: string;
}) {
  const router = useRouter();

  const [value, setValue] = useState(name);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const normalized = value.trim().replace(/\s+/g, " ");
  const canSave =
    normalized.length >= 2 &&
    normalized.length <= 80 &&
    normalized !== name &&
    !pending;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canSave) {
      return;
    }

    setPending(true);
    setError(null);
    setSaved(false);

    try {
      const { error: updateError } = await authClient.updateUser({
        name: normalized,
      });

      if (updateError) {
        setError(
          updateError.message || "Não foi possível salvar o nome."
        );
        return;
      }

      setValue(normalized);
      setSaved(true);
      router.refresh();
    } catch {
      setError("Falha de conexão. Tente novamente.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      <div className="grid gap-1.5">
        <label
          htmlFor="name"
          className="text-sm font-medium text-foreground"
        >
          Nome
        </label>

        <Input
          id="name"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setSaved(false);
          }}
          minLength={2}
          maxLength={80}
          autoComplete="name"
          required
        />

        <p className="text-xs text-muted-foreground">
          Entre 2 e 80 caracteres.
        </p>
      </div>

      <div className="grid gap-1.5">
        <label
          htmlFor="email"
          className="text-sm font-medium text-foreground"
        >
          E-mail
        </label>

        <Input
          id="email"
          type="email"
          value={email}
          readOnly
          className="bg-secondary/40"
        />

        <p className="text-xs text-muted-foreground">
          O e-mail é usado para entrar e não pode ser alterado aqui.
        </p>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {saved ? (
        <p role="status" className="text-sm text-muted-foreground">
          Nome atualizado.
        </p>
      ) : null}

      <div>
        <Button type="submit" disabled={!canSave}>
          {pending ? "Salvando..." : "Salvar alterações"}
        </Button>
      </div>
    </form>
  );
}