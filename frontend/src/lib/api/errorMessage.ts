import axios from 'axios';

export function errorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string; fieldErrors?: Record<string, string> } | undefined;
    const detalle = data?.fieldErrors && Object.values(data.fieldErrors)[0];
    return detalle || data?.message || 'No se pudo completar la operación. Inténtalo de nuevo.';
  }
  return 'No se pudo completar la operación. Inténtalo de nuevo.';
}
