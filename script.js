import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signInWithPopup,
    GoogleAuthProvider,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

import {
    getFirestore,
    collection,
    addDoc,
    query,
    orderBy,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyD9zaXOaIQWuWe3txcDbiLh5oqeszd6o4c",
    authDomain: "world-stars-album.firebaseapp.com",
    projectId: "world-stars-album",
    storageBucket: "world-stars-album.firebasestorage.app",
    messagingSenderId: "40115166140",
    appId: "1:40115166140:web:eb7058114eb2f9e6e629b9"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// Telas
const authScreen = document.getElementById('auth-screen');
const dashboardScreen = document.getElementById('dashboard-screen');
const albumGrid = document.getElementById('album-grid');

// Login
const inputEmail = document.getElementById('auth-email');
const inputSenha = document.getElementById('auth-senha');

// Jogadores
const inputNome = document.getElementById('jogador-nome');
const inputSelecao = document.getElementById('jogador-selecao');
const inputPosicao = document.getElementById('jogador-posicao');
const inputNumero = document.getElementById('jogador-numero');
const inputImagem = document.getElementById('jogador-imagem');

// Controle de autenticação
onAuthStateChanged(auth, (user) => {
    if (user) {
        authScreen.classList.add('hidden');
        dashboardScreen.classList.remove('hidden');
        document.getElementById('user-display-name').textContent =
            user.displayName || user.email;
        carregarJogadores();
    }else {
        authScreen.classList.remove('hidden');
        dashboardScreen.classList.add('hidden');
        albumGrid.innerHTML = '';
    }
});

// Cadastro
document.getElementById('btn-cadastro').addEventListener('click', async () => {
    const email = inputEmail.value.trim();
    const senha = inputSenha.value.trim();
    if (!email || !senha) {
        return alert('Preencha email e senha');
    }
    try {
        await createUserWithEmailAndPassword(auth, email, senha);
        alert('Conta administrativa criada com sucesso!');
    } catch (e) {alert(e.message);}
});

// Login
document.getElementById('btn-login').addEventListener('click', async () => {
    const email = inputEmail.value.trim();
    const senha = inputSenha.value.trim();

    if (!email || !senha) {
        return alert('Preencha email e senha');
    }
    try {
        await signInWithEmailAndPassword(auth, email, senha);

    } catch (e) {
        alert(e.message);
    }
});

// Google
document.getElementById('btn-google').addEventListener('click', async () => {
    try {
        await signInWithPopup(auth, googleProvider);
    } catch (e) {
        alert('Erro Google: ' + e.message);
    }
});

document.getElementById('btn-logout').addEventListener('click', () => {
    signOut(auth);

});

// Cadastrar jogador
document.getElementById('btn-cadastrar').addEventListener('click', async () => {
    const nome = inputNome.value.trim();
    const selecao = inputSelecao.value.trim();
    const posicao = inputPosicao.value;
    const numero = inputNumero.value.trim();
    const imagem = inputImagem.value.trim();

    if (!nome || !selecao || !numero) {
        return alert('Preencha os campos obrigatórios.');
    }
    try {
        await addDoc(collection(db, "jogadores"), {
            nome,
            selecao,
            posicao,
            numero: Number(numero),
            imagem
        });

        inputNome.value = '';
        inputSelecao.value = '';
        inputNumero.value = '';
        inputImagem.value = '';

    } catch (e) {
        console.error(e);

    }
});

// Carregar jogadores
function carregarJogadores() {
    const q = query(collection(db, "jogadores"),orderBy("numero", "asc"));
    
    onSnapshot(q, (snapshot) => {
        albumGrid.innerHTML = '';
        if (snapshot.empty) {
            albumGrid.innerHTML ='<p class="loading-text">Nenhum jogador cadastrado</p>';
        }
        snapshot.forEach((doc) => {
            const j = doc.data();
            const imgUrl = j.imagem || "https://upload.wikimedia.org/wikipedia/commons/8/89/Portrait_Placeholder.png";

            const card = document.createElement('div');
            card.classList.add('player-card');

            card.innerHTML = `
                <img src="${imgUrl}" alt="${j.nome}" class="player-img">
                <div class="player-info">
                <h4>${j.nome}</h4>
                <p class="player-country">${j.selecao}</p>
                <div class="player-meta">
                <span class="player-number">#${j.numero}</span>
                <span class="player-position">${j.posicao}</span>
                    </div>
                </div>
            `;
            albumGrid.appendChild(card);
        });
    });
}