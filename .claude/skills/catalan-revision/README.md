# catalan-revision

Una skill perquè el text en català que escriu un assistent passi pel corrector
de [Softcatalà](https://www.softcatala.org/) abans que el llegeixi ningú.

> **Aquesta és una peça solta.** El sistema muntat i documentat en català és a
> [gerardrosell.com](https://gerardrosell.com).

## El problema

Un assistent escriu un català correcte a mitges. La sintaxi és bona, però hi
cauen castellanismes que sonen naturals, diacrítics que la norma IEC del 2017
va treure i concordances que ningú llegint de pressa detecta. El text sembla
bé. Per això passa.

I hi ha una segona part: quan el corregeixes a mà i li dius que ho ha fet
malament, ho arregla aquell cop i torna a fer-ho el següent. La correcció no
és el problema. La repetició sí.

## Què fa

Passa el text per l'API pública de LanguageTool de Softcatalà i aplica només
cinc categories de correcció sense preguntar: ortografia, puntuació,
diacrítics IEC, concordança i mots confosos. Tota la resta — estil, registre,
pronoms febles — la llista a part perquè decideixis tu.

Aquesta divisió és el moll de l'os. Un corrector que ho aplica tot et canvia
la veu de la marca. Un que no aplica res no serveix de res.

## Què no fa

- No és un editor d'estil. No detectarà que un text sona a marca de gimnàs.
- No comprova el castellà ni l'anglès.
- **No comprova la veritat.** Un text pot sortir-ne impecable i dir una cosa
  falsa sobre el teu producte. Per això la skill acaba amb una comprovació
  escrita a mà.

## Instal·lació

Copia la carpeta a les teves skills:

```bash
git clone https://github.com/gerardrosell-glitch/catalan-revision.git
mkdir -p ~/.claude/skills/catalan-revision
cp catalan-revision/SKILL.md ~/.claude/skills/catalan-revision/
```

Després obre `SKILL.md` i canvia tres coses, que són les úniques que has de
tocar:

1. **La llista blanca.** Les marques i els termes en anglès que el corrector
   marcarà com a faltes. Sense això, `whey` es converteix en `ha` i `Phase` en
   `Plaça`. Són dos casos reals.
2. **La taula de correccions decidides.** Les formes que ja has discutit una
   vegada i no vols tornar a discutir.
3. **L'afirmació que el teu text no pot fer.** Una línia. La que el corrector
   no veurà mai.

## Dues coses que costen una tarda si no te les diu ningú

**Fes servir `curl`, no `urllib`.** Un intèrpret de Python acabat d'instal·lar
pot no tenir cap magatzem de certificats utilitzable, i la crida mor amb
`CERTIFICATE_VERIFY_FAILED`. `curl` fa servir el del sistema i continua
funcionant.

**Una petició cada cop.** Blocs d'uns 1.500 caràcters, en sèrie. En paral·lel
al mateix domini et guanyes un 403.

## Llicència

MIT. Fes-ne el que vulguis.
