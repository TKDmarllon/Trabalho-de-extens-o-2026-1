import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
  Alert
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function App() {

  const [tecnicas, setTecnicas] = useState([]);
  const [imagem, setImagem] = useState("");
  const [resposta, setResposta] = useState("");
  const [erradas, setErradas] = useState("");

  const [indiceAtual, setIndiceAtual] = useState(0);
  const [respostaMontada, setRespostaMontada] = useState([]);
  const [mostrarLista, setMostrarLista] = useState(false);

  useEffect(() => {
    carregarTecnicas();
  }, []);

  async function carregarTecnicas() {
    const data = await AsyncStorage.getItem("tecnicas");
    if (data) {
      setTecnicas(JSON.parse(data));
    }
  }

  async function salvarTecnicas(novas) {
    setTecnicas(novas);
    await AsyncStorage.setItem("tecnicas", JSON.stringify(novas));
  }

  function embaralhar(array) {
    return [...array].sort(() => Math.random() - 0.5);
  }

  function cadastrarTecnica() {

    if (!imagem || !resposta) {
      Alert.alert("Preencha imagem e resposta");
      return;
    }

    const nova = {
      imagem,
      resposta: resposta.trim().split(" "),
      erradas: erradas.split(",").map(p => p.trim()).filter(p => p !== "")
    };

    const novasTecnicas = [...tecnicas, nova];

    salvarTecnicas(novasTecnicas);

    setImagem("");
    setResposta("");
    setErradas("");
  }

  function excluirTecnica(index) {
    const novas = tecnicas.filter((_, i) => i !== index);
    salvarTecnicas(novas);
  }

  function adicionarPalavra(p) {
    setRespostaMontada([...respostaMontada, p]);
  }

  function apagarUltima() {
    setRespostaMontada(respostaMontada.slice(0, -1));
  }

  function verificar() {
    const correta = tecnicas[indiceAtual].resposta.join(" ");
    const montada = respostaMontada.join(" ");

    if (correta === montada) {
      Alert.alert("Correto 👊");
      proxima();
    } else {
      Alert.alert("Tente novamente ❌");
    }
  }

  function proxima() {
    setRespostaMontada([]);
    setIndiceAtual((indiceAtual + 1) % tecnicas.length);
  }

  async function resetarBanco() {
    await AsyncStorage.clear();
    setTecnicas([]);
    setIndiceAtual(0);
    setRespostaMontada([]);
    Alert.alert("Banco resetado!");
  }

  const tecnicaAtual = tecnicas[indiceAtual];

  return (
    <ScrollView style={styles.container}>

      <Text style={styles.titulo}>
        By Marllon Rocha - Equipe Black Belt
      </Text>

      <Text style={styles.subtitulo}>Cadastrar Técnica</Text>

      <TextInput
        placeholder="Link da imagem"
        value={imagem}
        onChangeText={setImagem}
        style={styles.input}
      />

      <TextInput
        placeholder="Resposta correta"
        value={resposta}
        onChangeText={setResposta}
        style={styles.input}
      />

      <TextInput
        placeholder="Opções de nomes errados"
        value={erradas}
        onChangeText={setErradas}
        style={styles.input}
      />

      <TouchableOpacity style={styles.botao} onPress={cadastrarTecnica}>
        <Text style={styles.textoBotao}>Cadastrar</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.botao}
        onPress={() => setMostrarLista(!mostrarLista)}
      >
        <Text style={styles.textoBotao}>
          Mostrar / Esconder Técnicas
        </Text>
      </TouchableOpacity>

      {mostrarLista &&
        tecnicas.map((t, i) => (
          <View key={i} style={styles.itemLista}>
            <Text>{t.resposta.join(" ")}</Text>
            <TouchableOpacity onPress={() => excluirTecnica(i)}>
              <Text style={{ color: "red" }}>Excluir</Text>
            </TouchableOpacity>
          </View>
        ))}

      {tecnicaAtual && (
        <>
          <Text style={styles.subtitulo}>Jogo</Text>

          <Image
            source={{ uri: tecnicaAtual.imagem }}
            style={styles.imagem}
          />

          <Text style={styles.areaMontada}>
            {respostaMontada.join(" ")}
          </Text>

          {embaralhar([
            ...tecnicaAtual.resposta,
            ...tecnicaAtual.erradas
          ]).map((p, i) => (
            <TouchableOpacity
              key={i}
              style={styles.opcao}
              onPress={() => adicionarPalavra(p)}
            >
              <Text style={{ color: "white" }}>{p}</Text>
            </TouchableOpacity>
          ))}

          <TouchableOpacity style={styles.verificar} onPress={verificar}>
            <Text style={styles.textoBotao}>Verificar</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.apagar} onPress={apagarUltima}>
            <Text style={styles.textoBotao}>Apagar Última</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.pular} onPress={proxima}>
            <Text style={styles.textoBotao}>Pular</Text>
          </TouchableOpacity>
        </>
      )}

      <TouchableOpacity style={styles.reset} onPress={resetarBanco}>
        <Text style={styles.textoBotao}>Resetar Banco</Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  titulo: { textAlign: "center", marginBottom: 10, fontSize: 12 },
  subtitulo: { fontSize: 18, marginVertical: 10 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginBottom: 10,
    borderRadius: 8
  },
  botao: {
    backgroundColor: "#1976d2",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10
  },
  textoBotao: { color: "white", textAlign: "center" },
  imagem: { width: "100%", height: 200, marginVertical: 10 },
  opcao: {
    backgroundColor: "#1976d2",
    padding: 10,
    borderRadius: 20,
    marginVertical: 4
  },
  verificar: { backgroundColor: "green", padding: 12, borderRadius: 8, marginVertical: 5 },
  apagar: { backgroundColor: "red", padding: 12, borderRadius: 8, marginVertical: 5 },
  pular: { backgroundColor: "orange", padding: 12, borderRadius: 8, marginVertical: 5 },
  reset: { backgroundColor: "#b00020", padding: 12, borderRadius: 8, marginVertical: 20 },
  areaMontada: { fontWeight: "bold", marginBottom: 10 },
  itemLista: { flexDirection: "row", justifyContent: "space-between", marginBottom: 5 }
});