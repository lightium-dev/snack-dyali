import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { Link, router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, RefreshControl, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { fetchPlats, getCachedPlats, syncPendingChanges, updatePlat } from '../src/api/plats';
import { runBackgroundSyncIfAvailable } from '../src/background/syncTask';
import { getPlatContent } from '../src/data/platContent';
import { colors } from '../src/theme/colors';
import type { Plat } from '../src/types/plat';

export default function Index() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const { data, isLoading, refetch } = useQuery<Plat[]>({
    queryKey: ['plats'],
    queryFn: fetchPlats,
    initialData: [],
    retry: 1,
  });

  useEffect(() => {
    (async () => {
      await runBackgroundSyncIfAvailable();
      const cached = await getCachedPlats();
      if (cached.length && (!data || data.length === 0)) {
        queryClient.setQueryData(['plats'], cached);
      }
      const storedOffline = await AsyncStorage.getItem('snack-offline');
      setOffline(storedOffline === 'true' || (cached.length > 0 && (!data || data.length === 0)));
    })();
  }, [data, queryClient]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set((data ?? []).map((item) => item.categorie)));
    return unique.filter(Boolean);
  }, [data]);

  const filtered = useMemo(() => {
    return (data ?? []).filter((plat) => {
      const matchesSearch = plat.nom.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = selectedCategory ? plat.categorie === selectedCategory : true;
      return matchesSearch && matchesCategory;
    });
  }, [data, search, selectedCategory]);

  const toggleAvailability = async (plat: Plat) => {
    try {
      await updatePlat(plat.id, { disponible: !plat.disponible });
      queryClient.invalidateQueries({ queryKey: ['plats'] });
    } catch {
      Alert.alert('Erreur', 'La mise à jour a échoué');
    }
  };

  const handleForceSync = async () => {
    setSyncing(true);
    try {
      const count = await syncPendingChanges();
      await refetch();
      setOffline(false);
      await AsyncStorage.setItem('snack-offline', 'false');
      Alert.alert('Synchronisation', `${count} changements synchronisés`);
    } catch {
      Alert.alert('Erreur', 'La synchronisation a échoué');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ paddingHorizontal: 18, paddingTop: 18, paddingBottom: 14, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 24, fontWeight: '800', color: colors.primary }}>Snack Dyali</Text>
            <Text style={{ color: colors.muted, marginTop: 2, fontSize: 13 }}>Gestion professionnelle du menu</Text>
          </View>
          <TouchableOpacity onPress={handleForceSync} style={syncButton}>
            <Ionicons name="sync" size={18} color={colors.surface} />
          </TouchableOpacity>
        </View>

        {offline ? (
          <View style={{ marginTop: 12, backgroundColor: colors.primaryContainer, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 12 }}>
            <Text style={{ color: colors.secondary, fontWeight: '700' }}>Mode hors ligne</Text>
          </View>
        ) : (
          <View style={{ marginTop: 12, backgroundColor: colors.surfaceBright, paddingVertical: 9, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, borderColor: colors.border }}>
            <Text style={{ color: colors.muted, fontSize: 12 }}>Dernière synchro : à l’instant</Text>
          </View>
        )}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={() => refetch()} tintColor={colors.primary} />}
        contentContainerStyle={{ padding: 16, paddingBottom: 96 }}
        ListHeaderComponent={() => (
          <View style={{ gap: 12, marginBottom: 12 }}>
            <View style={{ backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', shadowColor: colors.shadow, shadowOpacity: 0.08, shadowRadius: 10, elevation: 2 }}>
              <Ionicons name="search" size={18} color={colors.muted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Rechercher un plat..."
                style={{ flex: 1, paddingVertical: 12, paddingHorizontal: 8, color: colors.text, fontSize: 14 }}
              />
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <TouchableOpacity onPress={() => setSelectedCategory(null)} style={[chip, selectedCategory === null && { backgroundColor: colors.primary, borderColor: colors.primary }] }>
                <Text style={{ color: selectedCategory === null ? colors.surface : colors.text, fontWeight: '700' }}>Tout</Text>
              </TouchableOpacity>
              {categories.map((category) => (
                <TouchableOpacity key={category} onPress={() => setSelectedCategory(category)} style={[chip, selectedCategory === category && { backgroundColor: colors.primary, borderColor: colors.primary }] }>
                  <Text style={{ color: selectedCategory === category ? colors.surface : colors.text, fontWeight: '700' }}>{category}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => router.push({ pathname: '/plat/[id]', params: { id: item.id } })}
            style={{ backgroundColor: colors.surface, borderRadius: 18, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: colors.border, shadowColor: colors.shadow, shadowOpacity: 0.1, shadowRadius: 10, elevation: 3 }}
          >
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ width: 84, height: 84, borderRadius: 14, overflow: 'hidden', backgroundColor: colors.primarySoft }}>
                <Image source={getPlatContent(item.nom).image} style={{ width: 84, height: 84 }} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text, flex: 1 }}>{item.nom}</Text>
                  <Text style={{ color: colors.primary, fontWeight: '800', marginLeft: 8, fontSize: 13 }}>{item.prix} MAD</Text>
                </View>
                <View style={{ marginTop: 6, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, backgroundColor: colors.primaryContainer }}>
                    <Text style={{ color: colors.secondary, fontSize: 10, fontWeight: '700', textTransform: 'uppercase' }}>{item.categorie}</Text>
                  </View>
                  <Text style={{ color: item.disponible ? colors.success : colors.muted, fontSize: 12, fontWeight: '600' }}>
                    {item.disponible ? 'Disponible' : 'Indisponible'}
                  </Text>
                </View>
                <View style={{ marginTop: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: item.disponible ? colors.success : colors.muted }} />
                    <Text style={{ color: item.disponible ? colors.success : colors.muted, fontSize: 12, fontWeight: '700' }}>{item.disponible ? 'En stock' : 'Hors stock'}</Text>
                  </View>
                  <TouchableOpacity onPress={() => toggleAvailability(item)} style={{ backgroundColor: colors.primary, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 }}>
                    <Text style={{ color: colors.surface, fontWeight: '600', fontSize: 12 }}>{item.disponible ? 'Masquer' : 'Afficher'}</Text>
                  </TouchableOpacity>
                </View>
                <Text style={{ color: colors.muted, fontSize: 12, marginTop: 6 }}>{getPlatContent(item.nom).shortDescription}</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />

      <Link href="/formulaire" asChild>
        <TouchableOpacity style={fab}>
          <Ionicons name="add" size={28} color={colors.surface} />
        </TouchableOpacity>
      </Link>
    </View>
  );
}

function getCategoryIcon(category: string) {
  const normalized = category.toLowerCase();
  if (normalized.includes('boisson')) return 'wine';
  if (normalized.includes('dess')) return 'ice-cream';
  return 'restaurant';
}

const chip = {
  paddingHorizontal: 12,
  paddingVertical: 8,
  borderRadius: 999,
  backgroundColor: colors.primarySoft,
  borderWidth: 1,
  borderColor: colors.border,
};

const syncButton = {
  backgroundColor: colors.primary,
  padding: 10,
  borderRadius: 999,
  shadowColor: colors.shadow,
  shadowOpacity: 0.16,
  shadowRadius: 8,
  elevation: 3,
};

const fab = {
  position: 'absolute' as const,
  right: 20,
  bottom: 24,
  width: 58,
  height: 58,
  borderRadius: 29,
  backgroundColor: colors.primary,
  justifyContent: 'center' as const,
  alignItems: 'center' as const,
  elevation: 5,
  shadowColor: colors.shadow,
  shadowOpacity: 0.2,
  shadowRadius: 10,
};
