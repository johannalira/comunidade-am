// 1. BANCO DE DADOS E CONFIGURAÇÕES GERAIS

const eventosIniciais = []; 

function getEventos() {
    let evts = localStorage.getItem('eventos_oficiais_v2');
    if (!evts) {
        localStorage.setItem('eventos_oficiais_v2', JSON.stringify(eventosIniciais));
        return eventosIniciais;
    }
    return JSON.parse(evts);
}

function getUsuarioLogado() {
    return JSON.parse(localStorage.getItem('usuarioLogado'));
}


// 2. CONTROLE DE ACESSO (A TRAVA DE SEGURANÇA)

function atualizarMenu() {
    const user = getUsuarioLogado();
    const menuPerfil = document.getElementById('menu-perfil');
    const menuLogin = document.getElementById('menu-login');
    const menuCadastrar = document.getElementById('menu-cadastrar');

    if (user) {
        if(menuLogin) menuLogin.style.display = 'none';
        if(menuPerfil) {
            menuPerfil.style.display = 'block';
            menuPerfil.innerText = `Olá, ${user.nome}`;
        }
        // Mostra o botão "Criar Evento" APENAS se for organizador
        if(menuCadastrar) {
            menuCadastrar.style.display = user.tipo === 'organizador' ? 'block' : 'none';
        }
    } else {
        if(menuPerfil) menuPerfil.style.display = 'none';
        if(menuCadastrar) menuCadastrar.style.display = 'none';
    }
}


// 3. LÓGICA DA PÁGINA INICIAL (HOME)

if (document.getElementById('home-page')) {
    atualizarMenu();
    
    // Mudamos para aceitar categoria e busca
    function renderCards(categoria = "Todos", busca = "") {
        const grid = document.getElementById('lista-eventos');
        const eventos = getEventos();
        grid.innerHTML = '';

        const filtrados = eventos.filter(e => {
            const matchCat = (categoria === "Todos" || e.category === categoria);
            const matchBusca = e.title.toLowerCase().includes(busca.toLowerCase());
            return matchCat && matchBusca;
        });

        if(filtrados.length === 0) {
            grid.innerHTML = '<p>Nenhum evento encontrado.</p>';
            return;
        }

        filtrados.forEach(e => {
    const dataFormatada = e.date ? e.date.split('-').reverse().join('/') : 'A definir';
    const local = e.address || e.location || 'Local não informado';

    grid.innerHTML += `
        <div class="event-card" style="display: flex; flex-direction: column; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); transition: transform 0.3s; height: 100%;">
            
            <img src="${e.image}" alt="${e.title}" class="event-img" style="width: 100%; height: 200px; object-fit: cover;" onerror="this.onerror=null; this.src='https://via.placeholder.com/800x400?text=ComunidadeAM'">
            
            <div class="event-info" style="padding: 1.5rem; display: flex; flex-direction: column; flex-grow: 1;">
                <span class="event-category" style="font-size: 0.8rem; color: var(--destaque, #0277BD); font-weight: 700; text-transform: uppercase; margin-bottom: 0.5rem;">
                    ${e.category}
                </span>
                
                <h3 class="event-title" style="color: var(--primaria, #1B5E20); margin-bottom: 1rem; font-size: 1.2rem;">
                    ${e.title}
                </h3>
                
                <div class="event-meta" style="font-size: 0.9rem; color: #555; line-height: 1.6; margin-bottom: 1.5rem;">
                    ${dataFormatada}  ${e.time}<br>
                    ${local}
                </div>
                
                <a href="detalhes.html?id=${e.id}" class="btn-secondary" style="margin-top: auto; display: block; text-align: center; background-color: var(--secundaria, #334228); color: #fff; padding: 0.8rem; border-radius: 8px; font-weight: 600; transition: filter 0.2s;">
                    Ver detalhes
                </a>
            </div>
        </div>
    `;

        });
    }

    // 1. Escuta a barra de busca (Corrigido para o ID 'search-input' do seu HTML)
    const searchInput = document.getElementById('search-input');
    if(searchInput) {
        searchInput.addEventListener('input', (e) => {
            const catAtiva = document.querySelector('.cat-btn.active')?.getAttribute('data-cat') || "Todos";
            renderCards(catAtiva, e.target.value);
        });
    }

    // 2. Escuta os botões de categoria
    document.querySelectorAll('.cat-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const categoria = btn.getAttribute('data-cat');
            const busca = document.getElementById('search-input')?.value || "";
            renderCards(categoria, busca);
        });
    });
    
    renderCards(); // Carrega inicial
}


// 4. LÓGICA DA TELA DE CADASTRO / LOGIN

if (document.getElementById('cadastro-page')) {
    const formCadastro = document.getElementById('form-cadastro');
    
    formCadastro.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const tipoSelecionado = document.querySelector('input[name="tipo-conta"]:checked').value;
        const email = document.getElementById('email').value;
        
        const usuario = { 
            nome: email.split('@')[0], 
            email: email, 
            tipo: tipoSelecionado 
        };

        localStorage.setItem('usuarioLogado', JSON.stringify(usuario));
        
        if (tipoSelecionado === 'organizador') {
            window.location.href = "index.html";
        } else {
            window.location.href = "index.html";
        }
    });
}


// 5. LÓGICA DA TELA DE DETALHES DO EVENTO

if (document.getElementById('detalhe-page')) {
    atualizarMenu();
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const eventos = getEventos();
    const evento = eventos.find(e => e.id === id);

    if (evento) {
        document.getElementById('evt-img').src = evento.image;
        document.getElementById('evt-titulo').innerText = evento.title;
        document.getElementById('evt-desc').innerText = evento.description;
        document.getElementById('evt-data').innerText = `${evento.date.split('-').reverse().join('/')} às ${evento.time}`;
        document.getElementById('evt-local').innerText = evento.location;
        document.getElementById('evt-org').innerText = evento.organizer;
    } else {
        document.querySelector('.container').innerHTML = "<h2>Evento não encontrado.</h2>";
    }
}


// 6. LÓGICA DE CRIAR EVENTO (SÓ PARA ORGANIZADOR)

if (document.getElementById('cadastro-evento-page')) {
    atualizarMenu();
    const user = getUsuarioLogado();
    
    // Chuta o usuário comum de volta pra home
    if (!user || user.tipo !== 'organizador') {
        alert("Ops! Esta área é exclusiva para Organizadores.");
        window.location.href = "index.html";
    }

    document.getElementById('form-novo-evento').addEventListener('submit', (e) => {
        e.preventDefault();
        const novoEvento = {
            id: Date.now().toString(),
            title: document.getElementById('titulo').value,
            category: document.getElementById('categoria').value,
            date: document.getElementById('data').value,
            time: document.getElementById('hora').value,
            location: document.getElementById('local').value,
            image: document.getElementById('imagem').value || 'https://via.placeholder.com/800x400',
            description: document.getElementById('descricao').value,
            organizer: user.nome,
            ownerEmail: user.email
        };

        const eventos = getEventos();
        eventos.push(novoEvento);
        localStorage.setItem('eventos_oficiais_v2', JSON.stringify(eventos));
        
        alert("Evento cadastrado com sucesso!");
        window.location.href = "perfil.html";
    });
}


// 7. LÓGICA DO PERFIL (DIFERENTE PARA CADA TIPO)

if (document.getElementById('perfil-page')) {
    atualizarMenu();
    const user = getUsuarioLogado();
    
    if (!user) {
        window.location.href = "cadastro.html";
    } else {
        document.getElementById('nome-usuario').innerText = user.nome;
        const conteudoPerfil = document.getElementById('conteudo-perfil');

        if (user.tipo === 'organizador') {
            document.getElementById('tipo-usuario').innerText = "Perfil: Organizador de Eventos";
            
            const eventos = getEventos().filter(e => e.ownerEmail === user.email);
            let html = `
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                    <h3 style="color: var(--primaria);">Meus Eventos Publicados</h3>
                    <a href="event.html" class="btn btn-primary">+ Novo Evento</a>
                </div>
                <ul class="lista-dashboard" style="list-style: none;">`;
            
            if(eventos.length === 0) html += `<p>Você ainda não publicou nenhum evento.</p>`;
            
            eventos.forEach(e => {
                html += `
                    <li style="background: var(--branco); padding: 1rem; margin-bottom: 1rem; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; border: 1px solid var(--cinza);">
                        <div>
                            <strong>${e.title}</strong><br>
                            <small>${e.date.split('-').reverse().join('/')}</small>
                        </div>
                        <button class="btn btn-danger" onclick="excluirEvento('${e.id}')">Excluir</button>
                    </li>
                `;
            });
            html += `</ul>`;
            conteudoPerfil.innerHTML = html;
        } else {
            document.getElementById('tipo-usuario').innerText = "Perfil: Participante";
            conteudoPerfil.innerHTML = `
                <h3 style="color: var(--primaria); margin-bottom: 1rem;">Meus Eventos Salvos</h3>
                <div class="card" style="padding: 2rem; text-align: center; border: 2px dashed var(--cinza); box-shadow: none;">
                    <p style="color: #666;">Você ainda não salvou nenhum evento para ir.</p>
                    <a href="index.html" class="btn btn-primary" style="margin-top: 1rem; display: inline-block;">Explorar Eventos</a>
                </div>
            `;
        }
    }

    document.getElementById('btn-sair').addEventListener('click', () => {
        localStorage.removeItem('usuarioLogado');
        window.location.href = "index.html";
    });

    window.excluirEvento = (id) => {
    if(confirm("Tem certeza que deseja excluir este evento?")) {
        let eventos = getEventos().filter(e => e.id !== id);
        // O nome aqui deve ser exatamente igual ao usado em getEventos() e no cadastro
        localStorage.setItem('eventos_oficiais_v2', JSON.stringify(eventos));
        window.location.reload();
    }
};
}