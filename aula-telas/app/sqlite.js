import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Button, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabase("despesas.db");

export default function App() {
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [categoria, setCategoria] = useState("");
  const [despesas, setDespesas] = useState([]);
  const [total, setTotal] = useState(0);

  // Cria tabela na primeira execução
  useEffect(() => {
    db.transaction((tx) => {
      tx.executeSql(
        `CREATE TABLE IF NOT EXISTS despesas (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          descricao TEXT NOT NULL,
          valor REAL NOT NULL,
          categoria TEXT
        );`
      );
    });
    carregarDespesas();
  }, []);

  // Inserir nova despesa
  const salvarDespesa = () => {
    if (!descricao.trim() || isNaN(valor) || parseFloat(valor) <= 0) {
      alert("Preencha descrição e valor válido (>0)");
      return;
    }
    db.transaction((tx) => {
      tx.executeSql(
        "INSERT INTO despesas (descricao, valor, categoria) VALUES (?, ?, ?);",
        [descricao, parseFloat(valor), categoria || "Outros"],
        () => {
          setDescricao("");
          setValor("");
          setCategoria("");
          carregarDespesas(); // Atualiza lista automaticamente
        }
      );
    });
  };

  // Buscar despesas
  const carregarDespesas = () => {
    db.transaction((tx) => {
      tx.executeSql(
        "SELECT * FROM despesas ORDER BY id DESC;",
        [],
        (_, { rows }) => {
          const data = rows._array;
          setDespesas(data);
          setTotal(data.reduce((acc, d) => acc + d.valor, 0));
        }
      );
    });
  };

  // Excluir uma despesa
  const excluirDespesa = (id) => {
    db.transaction((tx) => {
      tx.executeSql("DELETE FROM despesas WHERE id = ?;", [id], () => {
        carregarDespesas();
      });
    });
  };

  // Limpar todas as despesas
  const apagarTodas = () => {
    db.transaction((tx) => {
      tx.executeSql("DELETE FROM despesas;", [], () => {
        carregarDespesas();
      });
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>💰 Despesas Diárias</Text>

      <TextInput
        placeholder="Descrição"
        style={styles.input}
        value={descricao}
        onChangeText={setDescricao}
      />
      <TextInput
        placeholder="Valor (ex: 12.50)"
        style={styles.input}
        keyboardType="numeric"
        value={valor}
        onChangeText={setValor}
      />
      <TextInput
        placeholder="Categoria (opcional)"
        style={styles.input}
        value={categoria}
        onChangeText={setCategoria}
      />


  <Button title="Salvar" onPress={salvarDespesa} />
  <Button title="Carregar" onPress={carregarDespesas} color="#007AFF" />
  <Button title="Apagar todas" onPress={apagarTodas} color="red" />

      <Text style={styles.total}>Total: R$ {total.toFixed(2)}</Text>

      <FlatList
        data={despesas}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <View>
              <Text style={styles.descricao}>{item.descricao} - R$ {item.valor.toFixed(2)}</Text>
              <Text style={styles.categoria}>Categoria: {item.categoria}</Text>
            </View>
            <TouchableOpacity onPress={() => excluirDespesa(item.id)}>
              <Text style={styles.excluir}>❌</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, marginTop: 40 },
  titulo: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 8, marginBottom: 10, borderRadius: 5 },
  total: { fontSize: 18, fontWeight: "bold", marginVertical: 10 },
  item: { flexDirection: "row", justifyContent: "space-between", padding: 10, borderBottomWidth: 1 },
  descricao: { fontSize: 16 },
  categoria: { fontSize: 14, color: "gray" },
  excluir: { fontSize: 18, color: "red" },
});
