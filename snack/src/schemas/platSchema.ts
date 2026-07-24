import { z } from 'zod';
import type { PlatInput } from '../types/plat';

export const platFormSchema = z.object({
  nom: z.string().trim().min(1, 'Le nom est requis'),
  prix: z.string().trim().min(1, 'Le prix est requis').regex(/^\d+(\.\d+)?$/, 'Le prix est invalide'),
  categorie: z.string().trim().min(1, 'La catégorie est requise'),
  disponible: z.boolean(),
});

export type PlatFormValues = z.infer<typeof platFormSchema>;

export function toPlatPayload(values: PlatFormValues): PlatInput {
  return {
    nom: values.nom.trim(),
    prix: Number(values.prix),
    categorie: values.categorie.trim(),
    disponible: values.disponible,
  };
}
