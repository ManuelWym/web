import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createCursoMaterial,
  deleteCursoMaterial,
  moveCursoMaterial,
  replaceCursoArchivo,
  updateCursoMaterial,
  updateCursoMaterialEstado,
  updateCursoSeccionMaterialesEstado,
  uploadCursoArchivo,
} from "@/features/docente/services/DocenteCursoContenidoService";
import { cursoSeccionesQueryKey } from "@/features/shared/hooks/useCursoSecciones";
import type {
  CursoMaterial,
  CursoMaterialEstado,
  CursoMaterialNuevoPayload,
  CursoMaterialPayload,
} from "@/features/shared/types/Curso";
import { getErrorMessage } from "@/features/shared/utils/CursoApiUtils";

type SaveMaterialVariables =
  | { material: CursoMaterial; payload: CursoMaterialPayload }
  | { material: null; seccionId: string; payload: CursoMaterialNuevoPayload };

type SaveArchivoVariables =
  | { material: CursoMaterial; archivo: File }
  | { material: null; seccionId: string; titulo: string; archivo: File };

interface MoveMaterialVariables {
  materialId: string;
  seccionId: string;
  orden: number;
}

interface SeccionEstadoVariables {
  seccionId: string;
  estado: CursoMaterialEstado;
}

function useInvalidateSecciones(cursoId: number) {
  const queryClient = useQueryClient();
  return () => void queryClient.invalidateQueries({ queryKey: cursoSeccionesQueryKey(cursoId) });
}

export function useDocenteMaterialSave(cursoId: number) {
  const invalidate = useInvalidateSecciones(cursoId);

  return useMutation({
    mutationFn: (variables: SaveMaterialVariables) => variables.material === null
      ? createCursoMaterial(variables.seccionId, variables.payload)
      : updateCursoMaterial(variables.material.id, variables.payload),
    onSuccess: (_saved, { material }) => {
      toast.success(material ? "Material actualizado." : "Material creado como borrador.");
      invalidate();
    },
  });
}

export function useDocenteArchivoSave(cursoId: number) {
  const invalidate = useInvalidateSecciones(cursoId);

  return useMutation({
    mutationFn: (variables: SaveArchivoVariables) => variables.material === null
      ? uploadCursoArchivo(variables.seccionId, variables.titulo, variables.archivo)
      : replaceCursoArchivo(variables.material.id, variables.archivo),
    onSuccess: (_saved, { material }) => {
      toast.success(material ? "Archivo reemplazado." : "Archivo subido como borrador.");
      invalidate();
    },
  });
}

export function useDocenteMaterialMove(cursoId: number) {
  const invalidate = useInvalidateSecciones(cursoId);

  return useMutation({
    mutationFn: ({ materialId, seccionId, orden }: MoveMaterialVariables) =>
      moveCursoMaterial(materialId, seccionId, orden),
    onSuccess: () => {
      toast.success("Posición del material actualizada.");
      invalidate();
    },
  });
}

export function useDocenteMaterialDelete(cursoId: number) {
  const invalidate = useInvalidateSecciones(cursoId);

  return useMutation({
    mutationFn: (materialId: string) => deleteCursoMaterial(materialId),
    onSuccess: () => {
      toast.success("Material eliminado.");
      invalidate();
    },
    onError: (error) => toast.error(getErrorMessage(error, "No se pudo eliminar el material.")),
  });
}

export function useDocenteMaterialEstado(cursoId: number) {
  const invalidate = useInvalidateSecciones(cursoId);
  const mutation = useMutation({
    mutationFn: (material: CursoMaterial) => updateCursoMaterialEstado(
      material.id,
      material.estado === "publicado" ? "borrador" : "publicado",
    ),
    onSuccess: (updated) => {
      toast.success(updated.estado === "publicado" ? "Material publicado." : "Material ocultado.");
      invalidate();
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, "No se pudo cambiar la visibilidad del material.")),
  });

  return {
    toggle: (material: CursoMaterial) => mutation.mutate(material),
    busyId: mutation.isPending ? mutation.variables?.id ?? null : null,
  };
}

export function useDocenteSeccionEstado(cursoId: number) {
  const invalidate = useInvalidateSecciones(cursoId);
  const mutation = useMutation({
    mutationFn: ({ seccionId, estado }: SeccionEstadoVariables) =>
      updateCursoSeccionMaterialesEstado(seccionId, estado),
    onSuccess: (_result, { estado }) => {
      toast.success(estado === "publicado"
        ? "Todos los materiales fueron publicados."
        : "Todos los materiales fueron ocultados.");
      invalidate();
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, "No se pudo cambiar la visibilidad de la sección.")),
  });

  return {
    setEstado: (seccionId: string, estado: CursoMaterialEstado) => mutation.mutate({ seccionId, estado }),
    busyEstado: mutation.isPending ? mutation.variables?.estado ?? null : null,
  };
}
