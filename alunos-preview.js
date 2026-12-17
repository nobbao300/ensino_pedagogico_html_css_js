const inputHtml = document.querySelector("#arquivo-html");
const inputCss = document.querySelector("#arquivo-css");
const estadoHtml = document.querySelector("#estado-html");
const estadoCss = document.querySelector("#estado-css");
const previa = document.querySelector("#previa-aluno");
const botaoResetar = document.querySelector("#resetar-simulador");

const politicaPrevia = "default-src 'none'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; form-action 'none'; base-uri 'none'";
const documentoVazio = '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><body style="font: 16px sans-serif; color: #475569; padding: 24px">Selecione um arquivo HTML para começar.</body></html>';
const limiteArquivo = 2 * 1024 * 1024;

let codigoHtml = "";
let codigoCss = "";
let versaoHtml = 0;
let versaoCss = 0;

function atualizarPrevia() {
    if (!codigoHtml) {
        previa.srcdoc = documentoVazio;
        return;
    }

    const pagina = new DOMParser().parseFromString(codigoHtml, "text/html");
    const politica = pagina.createElement("meta");
    politica.httpEquiv = "Content-Security-Policy";
    politica.content = politicaPrevia;
    pagina.head.prepend(politica);

    if (codigoCss) {
        const estilo = pagina.createElement("style");
        estilo.textContent = codigoCss;
        pagina.head.append(estilo);
    }

    previa.srcdoc = "<!doctype html>\n" + pagina.documentElement.outerHTML;
}

async function carregarArquivo(tipo, arquivo) {
    const html = tipo === "html";
    const estado = html ? estadoHtml : estadoCss;
    const versao = html ? ++versaoHtml : ++versaoCss;
    const extensaoValida = html ? /\.(html?|txt)$/i : /\.(css|txt)$/i;

    if (!extensaoValida.test(arquivo.name)) {
        estado.textContent = "Formato inválido para este campo.";
        return;
    }
    if (arquivo.size > limiteArquivo) {
        estado.textContent = "O arquivo deve ter no máximo 2 MB.";
        return;
    }

    try {
        const conteudo = await arquivo.text();
        if (versao !== (html ? versaoHtml : versaoCss)) return;
        if (html) codigoHtml = conteudo;
        else codigoCss = conteudo;
        estado.textContent = arquivo.name + " carregado.";
        atualizarPrevia();
    } catch {
        estado.textContent = "Não foi possível ler este arquivo.";
    }
}

for (const [tipo, input] of [["html", inputHtml], ["css", inputCss]]) {
    const area = input.closest(".area-arquivo");
    input.addEventListener("change", () => {
        if (input.files[0]) carregarArquivo(tipo, input.files[0]);
    });
    area.addEventListener("dragover", evento => {
        evento.preventDefault();
        area.classList.add("arrastando");
    });
    area.addEventListener("dragleave", () => area.classList.remove("arrastando"));
    area.addEventListener("drop", evento => {
        evento.preventDefault();
        area.classList.remove("arrastando");
        if (evento.dataTransfer.files[0]) carregarArquivo(tipo, evento.dataTransfer.files[0]);
    });
}

botaoResetar.addEventListener("click", () => {
    versaoHtml++;
    versaoCss++;
    codigoHtml = "";
    codigoCss = "";
    inputHtml.value = "";
    inputCss.value = "";
    estadoHtml.textContent = "Nenhum HTML selecionado.";
    estadoCss.textContent = "Nenhum CSS selecionado.";
    atualizarPrevia();
});

atualizarPrevia();
