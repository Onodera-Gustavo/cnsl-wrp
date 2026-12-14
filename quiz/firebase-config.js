/*
  Configuração do ranking compartilhado (Firebase Firestore).
  Enquanto estiver null, o quiz usa o ranking só deste aparelho.
  Para ligar: cole aqui o objeto firebaseConfig que o console do Firebase mostra
  (Configurações do projeto > Seus apps > Web). Exemplo:

  window.FIREBASE_CONFIG = {
    apiKey: "AIza...",
    authDomain: "quiz-conselho.firebaseapp.com",
    projectId: "quiz-conselho",
    storageBucket: "quiz-conselho.appspot.com",
    messagingSenderId: "1234567890",
    appId: "1:1234567890:web:abc123"
  };

  A apiKey do Firebase Web não é segredo: quem protege os dados são as regras (firestore.rules).
*/
window.FIREBASE_CONFIG = null;
