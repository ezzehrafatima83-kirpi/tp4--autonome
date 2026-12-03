
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  ScrollView,
} from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

const BUDGET = 200;

const initialDepenses: Depense[] = [
  { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
  { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
  { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
  { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
];

export default function App() {
  const [depenses, setDepenses] = useState<Depense[]>(initialDepenses);
  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');
  const [filtre, setFiltre] = useState<'Toutes' | 'En attente'>('Toutes');
  const [message, setMessage] = useState('');
  const [editionId, setEditionId] = useState<number | null>(null);
  const [prochainId, setProchainId] = useState(5);

  const total = depenses.reduce((s, d) => s + d.montant, 0);
  const valide = depenses
    .filter(d => d.validee)
    .reduce((s, d) => s + d.montant, 0);
  const attente = total - valide;

  const visibles = filtre === 'Toutes'
    ? depenses
    : depenses.filter(d => !d.validee);

  const reinitialiser = () => {
    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setEditionId(null);
  };

  const enregistrer = () => {
    const nom = libelle.trim();
    const valeurTexte = montant.trim().replace(',', '.');
    const valeur = Number(valeurTexte);

    if (!nom) {
      setMessage('Veuillez saisir un libellé.');
      return;
    }

    if (!valeurTexte || !Number.isFinite(valeur) || valeur <= 0) {
      setMessage('Veuillez saisir un montant positif valide.');
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(valeurTexte)) {
      setMessage('Maximum deux chiffres après la virgule.');
      return;
    }

    if (editionId !== null) {
      setDepenses(prev =>
        prev.map(d =>
          d.id === editionId
            ? { ...d, libelle: nom, montant: valeur, categorie }
            : d
        )
      );
      setMessage('Dépense modifiée avec succès.');
    } else {
      const nouvelle: Depense = {
        id: prochainId,
        libelle: nom,
        montant: valeur,
        categorie,
        validee: false,
      };
      setDepenses(prev => [...prev, nouvelle]);
      setProchainId(prev => prev + 1);
      setMessage('Dépense ajoutée avec succès.');
    }

    reinitialiser();
  };

  const changerStatut = (id: number) => {
    setDepenses(prev =>
      prev.map(d => d.id === id ? { ...d, validee: !d.validee } : d)
    );
  };

  const supprimer = (id: number) => {
    setDepenses(prev => prev.filter(d => d.id !== id));
    if (editionId === id) reinitialiser();
  };

  const modifier = (d: Depense) => {
    setLibelle(d.libelle);
    setMontant(String(d.montant));
    setCategorie(d.categorie);
    setEditionId(d.id);
    setMessage('Mode modification.');
  };

  const boutonCategorie = (c: Categorie) => (
    <Pressable
      key={c}
      style={[styles.categoryButton, categorie === c && styles.selected]}
      onPress={() => setCategorie(c)}
    >
      <Text style={styles.categoryText}>{c}</Text>
    </Pressable>
  );

  const afficherDepense = ({ item }: { item: Depense }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.depenseNom}>{item.libelle}</Text>
        <Text style={styles.amount}>{item.montant.toFixed(2)} MAD</Text>
      </View>

      <Text style={styles.detail}>
        {item.categorie} | {item.validee ? 'Validée' : 'En attente'}
      </Text>

      <View style={styles.actions}>
        <Pressable style={styles.actionButton} onPress={() => changerStatut(item.id)}>
          <Text style={styles.actionText}>
            {item.validee ? 'En attente' : 'Valider'}
          </Text>
        </Pressable>

        <Pressable style={styles.editButton} onPress={() => modifier(item)}>
          <Text style={styles.actionText}>Modifier</Text>
        </Pressable>

        <Pressable style={styles.deleteButton} onPress={() => supprimer(item.id)}>
          <Text style={styles.actionText}>Supprimer</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>CampusBudget</Text>
      <Text style={styles.subtitle}>Mes dépenses étudiantes</Text>

      <View style={styles.stats}>
        <Text style={styles.statText}>Nombre de dépenses : {depenses.length}</Text>
        <Text style={styles.statText}>Total : {total.toFixed(2)} MAD</Text>
        <Text style={styles.statText}>Montant validé : {valide.toFixed(2)} MAD</Text>
        <Text style={styles.statText}>En attente : {attente.toFixed(2)} MAD</Text>
        <Text style={styles.budget}>
          {total > BUDGET
            ? `Budget dépassé de ${(total - BUDGET).toFixed(2)} MAD`
            : `Budget restant : ${(BUDGET - total).toFixed(2)} MAD`}
        </Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.sectionTitle}>
          {editionId !== null ? 'Modifier une dépense' : 'Nouvelle dépense'}
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Libellé"
          value={libelle}
          onChangeText={setLibelle}
        />

        <TextInput
          style={styles.input}
          placeholder="Montant (MAD)"
          keyboardType="decimal-pad"
          value={montant}
          onChangeText={setMontant}
        />

        <Text style={styles.label}>Catégorie :</Text>
        <View style={styles.categories}>
          {(['Cours', 'Transport', 'Vie'] as Categorie[]).map(boutonCategorie)}
        </View>

        <Pressable style={styles.mainButton} onPress={enregistrer}>
          <Text style={styles.mainButtonText}>
            {editionId !== null ? 'Enregistrer' : 'Ajouter'}
          </Text>
        </Pressable>

        {editionId !== null && (
          <Pressable style={styles.cancelButton} onPress={reinitialiser}>
            <Text style={styles.actionText}>Annuler</Text>
          </Pressable>
        )}

        {message !== '' && <Text style={styles.message}>{message}</Text>}
      </View>

      <Text style={styles.sectionTitle}>Liste des dépenses</Text>

      <View style={styles.filters}>
        {(['Toutes', 'En attente'] as const).map(f => (
          <Pressable
            key={f}
            style={[styles.filterButton, filtre === f && styles.selected]}
            onPress={() => setFiltre(f)}
          >
            <Text style={styles.categoryText}>{f}</Text>
          </Pressable>
        ))}
      </View>

      {visibles.length === 0 ? (
        <Text style={styles.empty}>Aucune dépense pour le moment.</Text>
      ) : (
        <FlatList
          data={visibles}
          renderItem={afficherDepense}
          keyExtractor={item => String(item.id)}
          scrollEnabled={false}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F5F9' },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#243B64', textAlign: 'center', marginTop: 25 },
  subtitle: { textAlign: 'center', color: '#667085', marginBottom: 20 },
  stats: { backgroundColor: '#FFFFFF', padding: 16, borderRadius: 12, marginBottom: 18 },
  statText: { fontSize: 15, marginBottom: 7, color: '#344054' },
  budget: { fontSize: 17, fontWeight: 'bold', color: '#16845B', marginTop: 5 },
  form: { backgroundColor: '#FFFFFF', padding: 16, borderRadius: 12, marginBottom: 20 },
  sectionTitle: { fontSize: 19, fontWeight: 'bold', color: '#243B64', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#D0D5DD', borderRadius: 8, padding: 12, marginBottom: 12, backgroundColor: '#FFFFFF' },
  label: { marginBottom: 8, fontWeight: '600' },
  categories: { flexDirection: 'row', gap: 8, marginBottom: 15 },
  categoryButton: { flex: 1, padding: 10, borderRadius: 8, backgroundColor: '#E8EDF5', alignItems: 'center' },
  selected: { backgroundColor: '#BFD5F5' },
  categoryText: { color: '#243B64', fontWeight: '600' },
  mainButton: { backgroundColor: '#315A96', padding: 14, borderRadius: 8, alignItems: 'center' },
  mainButtonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
  message: { color: '#B54708', marginTop: 10, textAlign: 'center' },
  filters: { flexDirection: 'row', gap: 10, marginBottom: 15 },
  filterButton: { padding: 10, borderRadius: 8, backgroundColor: '#E8EDF5', flex: 1, alignItems: 'center' },
  card: { backgroundColor: '#FFFFFF', padding: 15, borderRadius: 10, marginBottom: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' },
  depenseNom: { fontSize: 17, fontWeight: 'bold', color: '#243B64' },
  amount: { fontWeight: 'bold', color: '#16845B' },
  detail: { color: '#667085', marginTop: 6, marginBottom: 12 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  actionButton: { backgroundColor: '#16845B', padding: 9, borderRadius: 7 },
  editButton: { backgroundColor: '#315A96', padding: 9, borderRadius: 7 },
  deleteButton: { backgroundColor: '#C0392B', padding: 9, borderRadius: 7 },
  cancelButton: { backgroundColor: '#667085', padding: 11, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  actionText: { color: '#FFFFFF', fontWeight: '600' },
  empty: { textAlign: 'center', color: '#667085', padding: 25 },
});

