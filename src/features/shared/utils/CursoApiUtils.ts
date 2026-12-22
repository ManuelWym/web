import axios from "axios";
import type { ApiErrorResponse } from "@/features/auth/types/ApiErrorResponse";

export function getCursoAuthHeaders(): { Authorization: string } {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("Tu sesión expiró. Inicia sesión para consultar tus cursos.");
  return { Authorization: `Bearer ${token}` };
}

export function getCursoApiError(error: unknown, fallback: string): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return error instanceof Error ? error.message : fallback;
  }

  if (!error.response) return "No se pudo conectar con el servidor. Intenta de nuevo más tarde.";
  if (error.response.status === 403) return "No tienes permiso para realizar esta acción en el curso.";

  const validation = Object.values(error.response.data?.errors ?? {})
    .flat()
    .find((item) => typeof item === "string");
  return validation ?? error.response.data?.message ?? `${fallback} (HTTP ${error.response.status}).`;
}

export function getCursoApiErrorMessages(error: unknown, fallback: string): string[] {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return [error instanceof Error ? error.message : fallback];
  }

  if (!error.response) {
    return ["No se pudo conectar con el servidor. Intenta de nuevo más tarde."];
  }
  if (error.response.status === 403) {
    return ["No tienes permiso para realizar esta acción en el curso."];
  }

  const validationMessages = Object.values(error.response.data?.errors ?? {})
    .flat()
    .filter((item): item is string => typeof item === "string");

  if (validationMessages.length > 0) return validationMessages;
  return [error.response.data?.message ?? `${fallback} (HTTP ${error.response.status}).`];
}

export function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}
