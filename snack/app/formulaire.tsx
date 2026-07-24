import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, ScrollView, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { createPlat, getPlatById, updatePlat } from '../src/api/plats';
import { colors } from '../src/theme/colors';
import { platFormSchema, toPlatPayload, type PlatFormValues } from '../src/schemas/platSchema';

const categories = ['Entrées', 'Plats', 'Desserts', 'Boissons'];

export default function FormulaireScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<PlatFormValues>({
    resolver: zodResolver(platFormSchema),
    defaultValues: {
      nom: '',
      prix: '',
      categorie: 'Plats',
      disponible: true,
    },
  });

  const selectedCategory = watch('categorie');

  useEffect(() => {
    const id = Number(params.id);
    if (id) {
      setIsEditing(true);
      (async () => {
        try {
          const plat = await getPlatById(id);
          reset({
            nom: plat.nom,
            prix: String(plat.prix),
            categorie: plat.categorie,
            disponible: plat.disponible,
          });
        } catch {
          Alert.alert('Erreur', 'Impossible de charger le plat');
        }
      })();
    }
  }, [params.id, reset]);

  const onSubmit = async (values: PlatFormValues) => {
    setLoading(true);
    try {
      const payload = toPlatPayload(values);
      if (isEditing) {
        const id = Number(params.id);
        await updatePlat(id, payload);
      } else {
        await createPlat(payload);
      }
      router.back();
    } catch {
      Alert.alert('Erreur', 'La sauvegarde a échoué');
    } finally {
      setLoading(false);
    }
  };

  const title = useMemo(() => (isEditing ? 'Modifier le plat' : 'Ajouter un plat'), [isEditing]);

  const handleDelete = () => {
    if (!isEditing) return;

    Alert.alert('Supprimer ce plat ?', 'Cette action est irréversible.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Oui, supprimer',
        style: 'destructive',
        onPress: async () => {
          try {
            await updatePlat(Number(params.id), { disponible: false });
            router.back();
          } catch {
            Alert.alert('Erreur', 'La suppression a échoué');
          }
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link href="/" asChild>
            <TouchableOpacity style={{ padding: 6 }}>
              <Ionicons name="arrow-back" size={22} color={colors.primary} />
            </TouchableOpacity>
          </Link>
          <Text style={{ fontSize: 20, fontWeight: '700', color: colors.text }}>{title}</Text>
          <View style={{ width: 34 }} />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 120, gap: 14 }}>
        <View style={{ backgroundColor: colors.surface, borderRadius: 18, padding: 16, gap: 12, borderWidth: 1, borderColor: colors.border, shadowColor: colors.shadow, shadowOpacity: 0.08, shadowRadius: 10, elevation: 2 }}>
          <Text style={labelStyle}>Nom du plat</Text>
          <Controller
            control={control}
            name="nom"
            render={({ field: { onChange, value } }) => (
              <TextInput value={value} onChangeText={onChange} placeholder="Ex: Couscous Royal" style={inputStyle} />
            )}
          />
          {errors.nom ? <Text style={errorText}>{errors.nom.message}</Text> : null}

          <Text style={labelStyle}>Prix (MAD)</Text>
          <Controller
            control={control}
            name="prix"
            render={({ field: { onChange, value } }) => (
              <TextInput value={value} onChangeText={onChange} keyboardType="decimal-pad" placeholder="0.00" style={inputStyle} />
            )}
          />
          {errors.prix ? <Text style={errorText}>{errors.prix.message}</Text> : null}

          <Text style={labelStyle}>Catégorie</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {categories.map((category) => (
              <TouchableOpacity key={category} onPress={() => setValue('categorie', category, { shouldValidate: true })} style={[chip, selectedCategory === category && { backgroundColor: colors.primary }] }>
                <Text style={{ color: selectedCategory === category ? colors.surface : colors.text, fontWeight: '600' }}>{category}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {errors.categorie ? <Text style={errorText}>{errors.categorie.message}</Text> : null}

          <View style={{ backgroundColor: colors.surfaceBright, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: colors.border }}>
            <View>
              <Text style={{ color: colors.text, fontWeight: '700' }}>Disponible</Text>
              <Text style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>Visible pour les clients</Text>
            </View>
            <Controller
              control={control}
              name="disponible"
              render={({ field: { value, onChange } }) => <Switch value={value} onValueChange={onChange} trackColor={{ false: colors.border, true: colors.primary }} />} 
            />
          </View>
        </View>

        {isEditing ? (
          <TouchableOpacity onPress={handleDelete} style={{ alignSelf: 'center', paddingVertical: 8 }}>
            <Text style={{ color: colors.danger, fontWeight: '700' }}>Supprimer le plat</Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>

      <View style={{ position: 'absolute', left: 16, right: 16, bottom: 16 }}>
        <TouchableOpacity onPress={handleSubmit(onSubmit)} style={buttonStyle}>
          <Text style={{ color: colors.surface, fontWeight: '700' }}>{loading ? 'En cours...' : 'Enregistrer'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const inputStyle = {
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: 12,
  paddingHorizontal: 12,
  paddingVertical: 11,
  color: colors.text,
  backgroundColor: colors.surfaceBright,
  fontSize: 14,
};

const buttonStyle = {
  backgroundColor: colors.primary,
  paddingVertical: 14,
  borderRadius: 14,
  alignItems: 'center' as const,
  shadowColor: colors.shadow,
  shadowOpacity: 0.18,
  shadowRadius: 10,
  elevation: 3,
};

const chip = {
  paddingHorizontal: 12,
  paddingVertical: 8,
  borderRadius: 999,
  backgroundColor: colors.primarySoft,
};

const labelStyle = {
  color: colors.muted,
  fontSize: 12,
  fontWeight: '700' as const,
  textTransform: 'uppercase' as const,
};

const errorText = {
  color: colors.danger,
  fontSize: 12,
};
