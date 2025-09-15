function generateNumericCode(len = 6) {
  // 6 chiffres, pas de 0-padding nécessaire si on force la longueur
  let s = "";
  for (let i = 0; i < len; i++) s += Math.floor(Math.random() * 10);
  return s;
}
module.exports = { generateNumericCode };
