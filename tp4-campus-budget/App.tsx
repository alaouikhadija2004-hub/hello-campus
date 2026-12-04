import { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

const BUDGET_INITIAL = 200;
const CATEGORIES: Categorie[] = ['Cours', 'Transport', 'Vie'];

const DEPENSES_INITIALES: Depense[] = [
  { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
  { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
  { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
  { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
];

export default function App() {
  const [depenses, setDepenses] = useState<Depense[]>(DEPENSES_INITIALES);
  const [libelle, setLibelle] = useState('');
  const [montantTexte, setMontantTexte] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');
  const [idEdition, setIdEdition] = useState<number | null>(null);
  const [filtre, setFiltre] = useState<'Toutes' | 'En attente'>('Toutes');
  const [message, setMessage] = useState('');

  const totalGeneral = Number(
    depenses.reduce((acc, d) => acc + d.montant, 0).toFixed(2)
  );
  const totalValide = Number(
    depenses
      .filter((d) => d.validee)
      .reduce((acc, d) => acc + d.montant, 0)
      .toFixed(2)
  );
  const totalAttente = Number(
    depenses
      .filter((d) => !d.validee)
      .reduce((acc, d) => acc + d.montant, 0)
      .toFixed(2)
  );
  const resteBudget = Number((BUDGET_INITIAL - totalGeneral).toFixed(2));

  const depensesAffichees =
    filtre === 'Toutes' ? depenses : depenses.filter((d) => !d.validee);

  function viderFormulaire() {
    setLibelle('');
    setMontantTexte('');
    setCategorie('Cours');
    setIdEdition(null);
  }

  function enregistrerDepense() {
    const libelleNettoye = libelle.trim();
    if (!libelleNettoye) {
      setMessage('Erreur : le libellé est obligatoire.');
      return;
    }

    const montantNormalise = montantTexte.trim().replace(',', '.');
    if (!/^\d+(\.\d{1,2})?$/.test(montantNormalise)) {
      setMessage('Erreur : montant invalide (max 2 décimales).');
      return;
    }

    const montantValeur = Number(montantNormalise);
    if (Number.isNaN(montantValeur) || montantValeur <= 0) {
      setMessage('Erreur : le montant doit être supérieur à 0.');
      return;
    }

    if (idEdition !== null) {
      setDepenses((prev) =>
        prev.map((d) =>
          d.id === idEdition
            ? { ...d, libelle: libelleNettoye, montant: montantValeur, categorie }
            : d
        )
      );
      viderFormulaire();
      setMessage('Dépense modifiée.');
    } else {
      setDepenses((prev) => {
        const prochainId = prev.reduce((max, d) => Math.max(max, d.id), 0) + 1;
        return [
          ...prev,
          {
            id: prochainId,
            libelle: libelleNettoye,
            montant: montantValeur,
            categorie,
            validee: false,
          },
        ];
      });
      viderFormulaire();
      setMessage('Dépense ajoutée.');
    }
  }

  function commencerModification(item: Depense) {
    setIdEdition(item.id);
    setLibelle(item.libelle);
    setMontantTexte(String(item.montant));
    setCategorie(item.categorie);
    setMessage('Mode modification actif.');
  }

  function changerStatut(id: number) {
    setDepenses((prev) =>
      prev.map((d) => (d.id === id ? { ...d, validee: !d.validee } : d))
    );
    setMessage('Statut mis à jour.');
  }

  function supprimerDepense(id: number) {
    setDepenses((prev) => prev.filter((d) => d.id !== id));
    if (idEdition === id) {
      viderFormulaire();
    }
    setMessage('Dépense supprimée.');
  }

  return (
    <View style={styles.ecran}>
      <FlatList
        data={depensesAffichees}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.contenu}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View>
            <Text style={styles.titre}>CampusBudget</Text>
            <Text style={styles.sousTitre}>Suivi des dépenses étudiantes</Text>

            <View style={styles.statsBoite}>
              <Text style={styles.statTexte}>
                Dépenses : {depenses.length} | Total : {totalGeneral} MAD
              </Text>
              <Text
                style={
                  resteBudget >= 0 ? styles.resteOk : styles.resteDepasse
                }
              >
                {resteBudget >= 0
                  ? `Budget restant : ${resteBudget} MAD`
                  : `Budget dépassé de ${Math.abs(resteBudget)} MAD`}
              </Text>
              <Text style={styles.detailStats}>
                Validées : {totalValide} MAD | En attente : {totalAttente} MAD
              </Text>
            </View>

            <View style={styles.formulaire}>
              <TextInput
                placeholder="Libellé (ex. Photocopies)"
                value={libelle}
                onChangeText={setLibelle}
                style={styles.input}
              />

              <TextInput
                placeholder="Montant en MAD (ex. 12.5)"
                value={montantTexte}
                onChangeText={setMontantTexte}
                keyboardType="decimal-pad"
                style={styles.input}
              />

              <View style={styles.ligne}>
                {CATEGORIES.map((cat) => (
                  <Pressable
                    key={cat}
                    onPress={() => setCategorie(cat)}
                    style={[
                      styles.btnCat,
                      categorie === cat && styles.btnCatActif,
                    ]}
                  >
                    <Text
                      style={[
                        styles.txtCat,
                        categorie === cat && styles.txtCatActif,
                      ]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <View style={styles.ligne}>
                <Pressable
                  onPress={enregistrerDepense}
                  style={[styles.btnPrincipal, { flex: 1 }]}
                >
                  <Text style={styles.txtPrincipal}>
                    {idEdition !== null ? 'Enregistrer' : 'Ajouter'}
                  </Text>
                </Pressable>

                {idEdition !== null && (
                  <Pressable
                    onPress={() => {
                      viderFormulaire();
                      setMessage('Modification annulée.');
                    }}
                    style={styles.btnAnnuler}
                  >
                    <Text style={styles.txtAnnuler}>Annuler</Text>
                  </Pressable>
                )}
              </View>

              {message !== '' && (
                <Text
                  style={[
                    styles.message,
                    message.startsWith('Erreur') && styles.erreur,
                  ]}
                >
                  {message}
                </Text>
              )}
            </View>

            <View style={styles.ligne}>
              {(['Toutes', 'En attente'] as const).map((mode) => (
                <Pressable
                  key={mode}
                  onPress={() => setFiltre(mode)}
                  style={[
                    styles.btnFiltre,
                    filtre === mode && styles.btnFiltreActif,
                  ]}
                >
                  <Text
                    style={[
                      styles.txtFiltre,
                      filtre === mode && styles.txtFiltreActif,
                    ]}
                  >
                    {mode}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.vide}>Aucune dépense à afficher.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.carte}>
            <Text style={styles.carteTitre}>
              {item.libelle} : {item.montant} MAD
            </Text>
            <Text style={styles.carteMeta}>
              {item.categorie} • {item.validee ? 'Validée' : 'En attente'}
            </Text>

            <View style={styles.ligne}>
              <Pressable
                onPress={() => changerStatut(item.id)}
                style={styles.btnAction}
              >
                <Text style={styles.txtAction}>
                  {item.validee ? 'En attente' : 'Valider'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => commencerModification(item)}
                style={styles.btnAction}
              >
                <Text style={styles.txtAction}>Modifier</Text>
              </Pressable>

              <Pressable
                onPress={() => supprimerDepense(item.id)}
                style={styles.btnSupprimer}
              >
                <Text style={styles.txtSupprimer}>Supprimer</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: '#F4F7FB', paddingTop: 40 },
  contenu: { padding: 16, paddingBottom: 30 },
  titre: { fontSize: 24, fontWeight: '700', color: '#0F294A' },
  sousTitre: { fontSize: 13, color: '#5A6B82', marginBottom: 12 },

  statsBoite: {
    backgroundColor: '#E8F0FE',
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  statTexte: { fontSize: 15, fontWeight: '700', color: '#0F294A' },
  resteOk: { fontSize: 14, fontWeight: '700', color: '#157347', marginTop: 4 },
  resteDepasse: { fontSize: 14, fontWeight: '700', color: '#B42318', marginTop: 4 },
  detailStats: { fontSize: 13, color: '#334155', marginTop: 4 },

  formulaire: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    marginBottom: 8,
    fontSize: 15,
    backgroundColor: '#F8FAFC',
  },
  ligne: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  btnCat: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
  },
  btnCatActif: { backgroundColor: '#1D4ED8', borderColor: '#1D4ED8' },
  txtCat: { color: '#0F294A', fontWeight: '600', fontSize: 13 },
  txtCatActif: { color: '#FFFFFF' },

  btnPrincipal: {
    backgroundColor: '#1D4ED8',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  txtPrincipal: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  btnAnnuler: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    justifyContent: 'center',
  },
  txtAnnuler: { color: '#1E293B', fontWeight: '600' },

  message: { color: '#157347', fontSize: 13, fontWeight: '600' },
  erreur: { color: '#B42318' },

  btnFiltre: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
  },
  btnFiltreActif: { backgroundColor: '#0F294A', borderColor: '#0F294A' },
  txtFiltre: { color: '#0F294A', fontWeight: '600' },
  txtFiltreActif: { color: '#FFFFFF' },

  carte: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },
  carteTitre: { fontSize: 16, fontWeight: '700', color: '#0F294A' },
  carteMeta: { fontSize: 13, color: '#475569', marginVertical: 6 },

  btnAction: {
    backgroundColor: '#E8F0FE',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 7,
  },
  txtAction: { color: '#1D4ED8', fontWeight: '600', fontSize: 13 },
  btnSupprimer: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 7,
  },
  txtSupprimer: { color: '#B42318', fontWeight: '600', fontSize: 13 },
  vide: { textAlign: 'center', color: '#64748B', marginTop: 20 },
});