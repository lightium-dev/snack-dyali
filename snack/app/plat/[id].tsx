import { Ionicons } from '@expo/vector-icons';
import { Link, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { getPlatById } from '../../src/api/plats';
import { getPlatContent } from '../../src/data/platContent';
import { colors } from '../../src/theme/colors';
import type { Plat } from '../../src/types/plat';

export default function PlatDetailScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const [plat, setPlat] = useState<Plat | null>(null);

  useEffect(() => {
    const id = Number(params.id);
    if (!id) return;

    (async () => {
      try {
        const data = await getPlatById(id);
        setPlat(data);
      } catch {
        Alert.alert('Erreur', 'Impossible de charger le plat');
      }
    })();
  }, [params.id]);

  if (!plat) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <Text style={{ color: colors.muted }}>Chargement...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 10, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link href="/" asChild>
            <TouchableOpacity style={{ padding: 6 }}>
              <Ionicons name="arrow-back" size={22} color={colors.primary} />
            </TouchableOpacity>
          </Link>
          <Text style={{ fontSize: 20, fontWeight: '700', color: colors.text }}>Détails</Text>
          <View style={{ width: 34 }} />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 16 }}>
        <View style={{ backgroundColor: colors.surface, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: colors.border }}>
          <View style={{ width: '100%', height: 220, borderRadius: 16, overflow: 'hidden', backgroundColor: colors.primarySoft }}>
            <Image source={getPlatContent(plat.nom).image} style={{ width: '100%', height: 220 }} />
          </View>
          <View style={{ marginTop: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 24, fontWeight: '800', color: colors.text }}>{plat.nom}</Text>
              <View style={{ marginTop: 8, flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: colors.primaryContainer }}>
                  <Text style={{ color: colors.secondary, fontWeight: '700', fontSize: 12 }}>{plat.categorie}</Text>
                </View>
                <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: plat.disponible ? colors.primarySoft : colors.surfaceVariant }}>
                  <Text style={{ color: plat.disponible ? colors.primary : colors.muted, fontWeight: '700', fontSize: 12 }}>
                    {plat.disponible ? 'Disponible' : 'Indisponible'}
                  </Text>
                </View>
              </View>
            </View>
            <Text style={{ color: colors.primary, fontSize: 18, fontWeight: '800', marginLeft: 8 }}>{plat.prix} MAD</Text>
          </View>
        </View>

        <View style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: colors.border }}>
          <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase' }}>Description</Text>
          <Text style={{ color: colors.text, marginTop: 8, lineHeight: 22 }}>
            {getPlatContent(plat.nom).description}
          </Text>
          <Text style={{ color: colors.primary, marginTop: 8, fontWeight: '700' }}>{getPlatContent(plat.nom).shortDescription}</Text>
        </View>

        <View style={{ gap: 10 }}>
          <TouchableOpacity style={{ backgroundColor: colors.primary, paddingVertical: 14, borderRadius: 14, alignItems: 'center' }}>
            <Text style={{ color: colors.surface, fontWeight: '700' }}>Modifier le plat</Text>
          </TouchableOpacity>
          <TouchableOpacity style={{ backgroundColor: colors.surface, paddingVertical: 14, borderRadius: 14, alignItems: 'center', borderWidth: 1, borderColor: colors.danger }}>
            <Text style={{ color: colors.danger, fontWeight: '700' }}>Supprimer</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

function getCategoryIcon(category: string) {
  const normalized = category.toLowerCase();
  if (normalized.includes('boisson')) return 'wine';
  if (normalized.includes('dess')) return 'ice-cream';
  return 'restaurant';
}
