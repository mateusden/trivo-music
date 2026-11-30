// ============================================================================
// PAGINAÇÃO — o laço que ninguém deveria reescrever.
// ============================================================================
// Só uma leitura do Trivo pagina hoje (o histórico de um canal), e mesmo assim
// todo bot que sobe histórico escreve o mesmo laço: chamar, olhar se voltou
// vazio, tirar o cursor do primeiro item, chamar de novo, parar. Escrito à
// mão, ele erra sempre nos mesmos três lugares — o critério de parada, o
// cursor tirado do item errado, e a falta de um teto que impeça um laço
// infinito quando o servidor devolve a mesma página.
//
// A forma é o iterador assíncrono, que é o que a linguagem já tem para isto:
// `for await (const mensagem of app.rest.messages({…}))`. Quem quer a página
// inteira (para contar, para pedir as reações junto) usa `.pages()`, que é o
// mesmo laço um degrau acima.
export function paginar(motor) {
    async function* paginas() {
        let cursor = null;
        for (let lidas = 0; lidas < motor.tetoDePaginas; lidas += 1) {
            const pagina = await motor.buscar(cursor);
            const itens = motor.itens(pagina);
            if (itens.length === 0)
                return;
            yield pagina;
            const seguinte = motor.proximo(pagina, itens);
            if (seguinte === null || seguinte === cursor)
                return;
            cursor = seguinte;
        }
    }
    async function* itens() {
        for await (const pagina of paginas()) {
            yield* motor.itens(pagina);
        }
    }
    return {
        [Symbol.asyncIterator]: itens,
        pages: paginas,
        async all() {
            const tudo = [];
            for await (const item of itens())
                tudo.push(item);
            return tudo;
        },
    };
}
