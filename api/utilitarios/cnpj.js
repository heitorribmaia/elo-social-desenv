// Confere os 14 números e os dois dígitos verificadores do CNPJ.
function calcularDigito(base) {
    const pesos = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const inicio = pesos.length - base.length;
    let soma = 0;
    for (let i = 0; i < base.length; i++) {
        soma += Number(base[i]) * pesos[inicio + i];
    }
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
}

function cnpjValido(texto) {
    const cnpj = String(texto).replace(/[^0-9]/g, "");
    if (cnpj.length !== 14 || /^(\d)\1{13}$/.test(cnpj)) {
        return false;
    }
    const d1 = calcularDigito(cnpj.substring(0, 12));
    const d2 = calcularDigito(cnpj.substring(0, 12) + d1);
    return cnpj[12] === String(d1) && cnpj[13] === String(d2);
}

module.exports = { cnpjValido };
