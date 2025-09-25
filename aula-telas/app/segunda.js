import React, { useState } from 'react';
import { View, Text, TextInput, Button, FlatList, StyleSheet, Alert, TouchableOpacity, ScrollView } from 'react-native';
import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('despesas.db');
db.execSync(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS despesas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    descricao TEXT NOT NULL,
    valor REAL NOT NULL
  );
`);

function getDespesas() {
  return db.getAllSync('SELECT * FROM despesas');
}

function insertDespesa(descricao, valor) {
  db.runSync('INSERT INTO despesas (descricao, valor) VALUES (?, ?)', [descricao, valor]);
}

export default function App() {
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [despesas, setDespesas] = useState([]);

  function salvarDespesa() {
    const desc = descricao.trim();
    const val = parseFloat(valor);
    if (!desc || isNaN(val)) {
      Alert.alert('Preencha todos os campos corretamente!');
      return;
    }
    insertDespesa(desc, val);
    setDescricao("");
    setValor("");
    carregarDespesas();
  }

  function carregarDespesas() {
    setDespesas(getDespesas());
  }

  function excluirDespesa(id) {
    db.runSync('DELETE FROM despesas WHERE id = ?', [id]);
    carregarDespesas();
  }

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <View style={estilos.container}>
        <Text style={estilos.titulo}>Despesas</Text>
        <TextInput
          value={descricao}
          onChangeText={text => {
            if (text.length <= 30) setDescricao(text);
          }}
          placeholder="Descrição"
          style={estilos.campoTexto}
          maxLength={30}
        />
        <TextInput
          value={valor}
          onChangeText={text => {
            // Permite só números e ponto, máximo 8 caracteres
            const filtered = text.replace(/[^0-9.]/g, '').slice(0, 8);
            setValor(filtered);
          }}
          placeholder="Valor (ex: 12.50)"
          style={estilos.campoTexto}
          keyboardType="numeric"
          maxLength={8}
        />
        <View style={estilos.botoes}>
          <Button title="Salvar" onPress={salvarDespesa} />
          <Button title="Carregar" onPress={carregarDespesas} />
        </View>
        <FlatList
          data={despesas}
          keyExtractor={item => String(item.id)}
          renderItem={({ item }) => (
            <View style={estilos.itemLinha}>
              <Text style={estilos.textoItem}>
                {item.descricao} - R$ {item.valor.toFixed(2)}
              </Text>
              <TouchableOpacity onPress={() => excluirDespesa(item.id)}>
                <Text style={estilos.excluir}>❌</Text>
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={<Text style={estilos.vazio}>Nenhuma despesa cadastrada.</Text>}
        />
      </View>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', minHeight: 600 },
  titulo: { fontSize: 20, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
  campoTexto: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, paddingHorizontal: 12, height: 44, marginBottom: 8, width: 320, maxWidth: '95%', alignSelf: 'center', textAlign: 'center' },
  botoes: { flexDirection: 'row', gap: 8, marginBottom: 16, justifyContent: 'center', width: 320, maxWidth: '95%', alignSelf: 'center' },
  total: { fontSize: 18, fontWeight: 'bold', marginVertical: 10, textAlign: 'center' },
  itemLinha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderColor: '#eee', paddingVertical: 6, width: 320, maxWidth: '95%', alignSelf: 'center' },
  textoItem: { fontSize: 16, textAlign: 'center', flex: 1 },
  excluir: { fontSize: 18, color: 'red', marginLeft: 10 },
  vazio: { textAlign: 'center', color: '#888', marginTop: 20 },
});
