const el = {
    cadToken: document.getElementById('cadToken'),
    btnCadastrar: document.getElementById('btnCadastrar'),
    btnLimpar: document.getElementById('btnLimpar'),
    tokensList: document.getElementById('tokensList'),
    testToken: document.getElementById('testToken'),
    tabelaAFD: document.querySelector('#tabelaAFD tbody'),
    simSteps: document.getElementById('simSteps'),
};

let tokens = [];
let afd = {
    estados: ['q0'],
    trans: { q0: {} },
    finais: new Set(),
};

function atualizarListaTokens() {
    el.tokensList.innerHTML = "";

    tokens.forEach(t => {
        const div = document.createElement("div");
        div.className = "chip";
        div.innerHTML = `${t} <button data-t="${t}">x</button>`;
        el.tokensList.appendChild(div);
    });

    document.querySelectorAll(".chip button").forEach(btn => {
        btn.onclick = () => removerToken(btn.dataset.t);
    });
}


function atualizarTabelaAFD() {
    const tbody = el.tabelaAFD;
    tbody.innerHTML = "";

    const letras = [..."abcdefghijklmnopqrstuvwxyz"];

    afd.estados.forEach(est => {
        const tr = document.createElement("tr");

        const tdEst = document.createElement("td");
        tdEst.textContent = est;
        tdEst.className = "state-name";  
        tr.appendChild(tdEst);

        letras.forEach(l => {
            const td = document.createElement("td");
            td.textContent = afd.trans[est][l] || "–";
            td.className = "matrix-cell";  
            tr.appendChild(td);
        });

        const tdFinal = document.createElement("td");
        tdFinal.className = "final-col";

        if (afd.finais.has(est)) {
            tdFinal.textContent = "✔";
            tr.classList.add("final-true");
        } else {
            tdFinal.textContent = "–";
        }
        tr.appendChild(tdFinal);

        tbody.appendChild(tr);
    });
}


function reconstruirAFD() {
    afd = { estados: ['q0'], trans: { q0: {} }, finais: new Set() };

    tokens.forEach(tok => {
        let atual = "q0";

        [...tok].forEach(ch => {
            if (!afd.trans[atual][ch]) {
                const novo = `q${afd.estados.length}`;
                afd.estados.push(novo);
                afd.trans[atual][ch] = novo;
                afd.trans[novo] = {};
            }
            atual = afd.trans[atual][ch];
        });

        afd.finais.add(atual);
    });

    atualizarTabelaAFD();
}


function cadastrarToken(tok) {
    tok = tok.trim().toLowerCase();
    if (!/^[a-z]+$/.test(tok)) return;

    if (!tokens.includes(tok)) {
        tokens.push(tok);
        atualizarListaTokens();
        reconstruirAFD();
    }

    el.cadToken.value = "";
}

function removerToken(tok) {
    tokens = tokens.filter(t => t !== tok);
    atualizarListaTokens();
    reconstruirAFD();
}

el.btnLimpar.onclick = () => {
    tokens = [];
    reconstruirAFD();
    atualizarListaTokens();
    atualizarTabelaAFD();
    el.simSteps.textContent = 'Ainda não digitado.';
};



function processarToken(tok) {
    let atual = "q0";
    let log = "";

    for (let ch of tok) {
        log += `Estado ${atual} -- '${ch}' --> `;

        if (!afd.trans[atual][ch]) {
            el.simSteps.textContent = log + "ERRO (transição inexistente)";
            return;
        }

        atual = afd.trans[atual][ch];
        log += atual + "\n";
    }

    if (afd.finais.has(atual))
        el.simSteps.textContent = log + "✔ TOKEN RECONHECIDO";
    else
        el.simSteps.textContent = log + "✖ NÃO RECONHECIDO";
}


el.testToken.addEventListener("keydown", e => {
    if (e.key === " ") {
        const tok = el.testToken.value.trim();
        if (tok) processarToken(tok);

        el.testToken.value = "";
        e.preventDefault();
    }
});

el.testToken.addEventListener("input", () => {

    if (el.testToken.value === "")
        el.simSteps.textContent = "Ainda não digitado.";
});

el.btnCadastrar.onclick = () => cadastrarToken(el.cadToken.value);

el.cadToken.addEventListener("keydown", e => {
    if (e.key === "Enter") {
        cadastrarToken(el.cadToken.value);
        e.preventDefault();
    }
});
