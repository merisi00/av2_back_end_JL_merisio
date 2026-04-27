const express = require('express' );
const app = express();
const PORT = 3000;

app.use(express.json());

let filmes = [];
let usuarios = [];
let favoritos = [];

let filmeIdCounter = 1;
let usuarioIdCounter = 1;
let favoritoIdCounter = 1;

const validarEmail = (email) => {
    return String(email).toLowerCase().match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
};

app.get('/', (req, res) => {
    res.send('API CineStream ativa. Use /filmes, /usuarios ou /favoritos.');
});

app.get('/filmes', (req, res) => {
    res.json(filmes);
});

app.post('/filmes', (req, res) => {
    const { titulo, genero, ano_lancamento } = req.body;
    if (!titulo || typeof titulo !== 'string' || titulo.trim() === '') {
        return res.status(400).json({ mensagem: 'Título inválido.' });
    }
    if (!genero || typeof genero !== 'string' || genero.trim() === '') {
        return res.status(400).json({ mensagem: 'Gênero inválido.' });
    }
    if (!ano_lancamento || !Number.isInteger(ano_lancamento)) {
        return res.status(400).json({ mensagem: 'Ano inválido.' });
    }
    const novoFilme = { id: filmeIdCounter++, titulo: titulo.trim(), genero: genero.trim(), ano_lancamento };
    filmes.push(novoFilme);
    res.status(201).json(novoFilme);
});

app.delete('/filmes/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = filmes.findIndex(f => f.id === id);
    if (index === -1) return res.status(404).json({ mensagem: 'Filme não encontrado.' });
    filmes.splice(index, 1);
    res.status(204).send();
});

app.get('/usuarios', (req, res) => {
    res.json(usuarios);
});

app.post('/usuarios', (req, res) => {
    const { nome, email, plano } = req.body;
    const planosValidos = ['Básico', 'Premium'];
    if (!nome || nome.trim() === '' || !email || !validarEmail(email) || !plano || !planosValidos.includes(plano)) {
        return res.status(400).json({ mensagem: 'Dados de usuário inválidos.' });
    }
    const novoUsuario = { id: usuarioIdCounter++, nome: nome.trim(), email: email.toLowerCase().trim(), plano };
    usuarios.push(novoUsuario);
    res.status(201).json(novoUsuario);
});

app.put('/usuarios/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const { nome, email, plano } = req.body;
    const index = usuarios.findIndex(u => u.id === id);
    if (index === -1) return res.status(404).json({ mensagem: 'Usuário não encontrado.' });
    if (nome) usuarios[index].nome = nome.trim();
    if (email && validarEmail(email)) usuarios[index].email = email.toLowerCase().trim();
    if (plano && ['Básico', 'Premium'].includes(plano)) usuarios[index].plano = plano;
    res.json(usuarios[index]);
});

app.post('/favoritos', (req, res) => {
    const { id_usuario, id_filme } = req.body;
    const usuarioExiste = usuarios.some(u => u.id === id_usuario);
    const filmeExiste = filmes.some(f => f.id === id_filme);
    if (!usuarioExiste || !filmeExiste) return res.status(404).json({ mensagem: 'Usuário ou Filme não encontrado.' });
    if (favoritos.some(fav => fav.id_usuario === id_usuario && fav.id_filme === id_filme)) {
        return res.status(409).json({ mensagem: 'Filme já favoritado.' });
    }
    const novoFavorito = { id: favoritoIdCounter++, id_usuario, id_filme };
    favoritos.push(novoFavorito);
    res.status(201).json(novoFavorito);
});

app.get('/favoritos', (req, res) => {
    res.json(favoritos);
});

app.get('/favoritos/usuario/:id_usuario', (req, res) => {
    const id_usuario = parseInt(req.params.id_usuario);
    const lista = favoritos.filter(fav => fav.id_usuario === id_usuario);
    const detalhes = lista.map(fav => {
        const filme = filmes.find(f => f.id === fav.id_filme);
        return filme ? { ...filme, favorito_id: fav.id } : null;
    }).filter(Boolean);
    res.json(detalhes);
});

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}` );
});
