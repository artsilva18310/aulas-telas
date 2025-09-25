import { useState } from "react";
import { View, Text, Button } from "react-native";
import { Link } from "expo-router";

export default function Home() {
  const [count, setCount] = useState(0);

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 12 }}>
   
      <Text>Contagem: finaças</Text>
     

      <Link href="/segunda" asChild>
        <Button title="Ir para a 2ª tela" />
      </Link>
     
    </View>
  );
}