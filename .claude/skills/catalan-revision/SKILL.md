---
name: catalan-revision
description: Passa tot el text en català pel corrector públic de LanguageTool (ca-ES) abans de lliurar-lo. Fes servir aquesta skill sempre que produeixis text en català que llegirà una altra persona — correus, missatges, copys d'anuncis, textos de web, articles — com a últim pas abans d'ensenyar-lo. També quan l'usuari digui "revisa la llengua", "passa-ho pel corrector", "Softcatalà", "està ben escrit?" o "corregeix el català".
---

# Revisió de llengua — LanguageTool (ca-ES)

Cap text en català surt sense passar per aquí. És l'últim pas, sempre, encara que el text sembli correcte.

## Com es fa

API pública de LanguageTool. No cal autenticació. L'endpoint de Softcatalà va
deixar de respondre (404, desembre de 2026); aquest funciona per a `ca-ES`.

```bash
curl -sS --max-time 10 -X POST \
  "https://api.languagetool.org/v2/check" \
  --data-urlencode "language=ca-ES" \
  --data-urlencode "text=$DRAFT" \
  -H "Accept: application/json"
```

Retorna un JSON amb un array `matches`. Cada element porta `message`, `offset`,
`length`, `replacements`, `rule.id` i `rule.category.id`.

**Fes servir `curl`, no `urllib`.** Sembla un detall d'estil i no ho és. Un
intèrpret de Python acabat d'instal·lar pot no tenir cap paquet de certificats
utilitzable, i llavors la crida mor amb `CERTIFICATE_VERIFY_FAILED` mentre
`curl`, que fa servir el magatzem del sistema, continua funcionant. Prescriure
`curl` aquí ha estat el que ha mantingut la revisió en peu un dia que la resta
de la cadena estava trencada.

**Dialecte: central** (`ca-ES`). Valencià només si l'usuari ho demana per a un
text concret.

**Límits pràctics.** Envia blocs d'un màxim d'uns 1.500 caràcters i **d'un en
un**. Diverses peticions en paral·lel al mateix domini fan que et bloquegin amb
un 403. Si passa, espera un minut i continua en sèrie.

**Si l'API no respon**, lliura igualment el text amb la nota
`[Corrector no disponible]`. Aquesta revisió no ha de bloquejar mai una entrega.

## Què s'aplica sol i què es consulta

Aplica les correccions d'aquestes cinc categories sense preguntar:

| categoryId | Què és |
| --- | --- |
| `TYPOS` | Faltes d'ortografia |
| `PUNCTUATION` | Puntuació |
| `DIACRITICS_IEC` | Accents diacrítics segons la norma IEC 2017 |
| `AGREEMENT` | Concordança |
| `CONFUSIONS` | Mots confosos |

Tota la resta — estil, registre, ambigüitat, pronoms febles, sintaxi — **no la
toquis**. Llista-la a part i que decideixi la persona. El corrector no entén la
veu de la marca.

Quan lliuris, digues quantes correccions has aplicat i de quin tipus. Si n'hi ha
alguna de discutible, ensenya l'original i la proposta perquè es triï.

## L'excepció que costa car aprendre: la llista blanca

`TYPOS` és la categoria més útil i la més perillosa, perquè el diccionari marca
com a falta qualsevol nom de marca i qualsevol terme en anglès, i proposa
substitucions que destrueixen el text. Exemples reals d'una revisió sobre
contingut de veritat: `whey` → `ha`, `Phase` → `Plaça`.

Per això la llista blanca no és opcional. Manté-la al costat d'aquesta skill i
hi afegeixes un terme cada cop que el corrector s'equivoca amb ell.

```
# llista-blanca.txt — no corregir mai aquestes formes
Ordenízate
Ordenízate Bcn
Bcn
Sílvia
WhatsApp
Instagram
Google
```

Regla d'aplicació: aplica el canvi només si (a) la categoria és una de les cinc
de dalt, (b) la forma no és a la llista blanca i (c) hi ha **una sola**
proposta de substitució. Si n'hi ha més d'una, és ambigu i es consulta.

## Correccions ja decidides

Un cop has decidit una forma, escriu-la aquí i deixa de discutir-la. Aquesta
taula és d'exemple: substitueix-la per la teva.

| Malament | Bé | Per què |
| --- | --- | --- |
| Sóc | Soc | Norma IEC 2017, sense diacrític |
| tenir que | haver de | Castellanisme |
| tamany | mida | Castellanisme |
| donçs | doncs | Ortografia |
| bueno / vale | bé / d'acord | Castellanisme |
| online | en línia | Anglicisme; terme decidit al copy |
| Baixa quan vulguis | Em puc donar de baixa quan vulgui | Calc de «darse de baja» |

## Vocabulari i tracte

Aquí hi va el que el corrector no pot saber: els termes que la teva marca ha
decidit, i si al client se'l tracta de tu o de vostè. Dues línies. Escriure-les
val més que qualsevol regla de LanguageTool.

## Una cosa que el corrector no comprova

**El corrector mira la llengua, no la veritat.** Un text pot sortir-ne net i
dir una cosa que no és certa sobre el teu producte.

En aquest projecte, la línia és: no afirmar ressenyes, valoracions, nombre de
clients ni disponibilitat d'una fitxa de Google Business Profile sense
verificar-ho. Cap corrector ortogràfic ho aturaria.

## Abast

S'aplica a: copys d'anuncis, posts orgànics, correus, missatgeria, textos de
web i de botiga, articles, prompts d'assistents, i qualsevol cosa que una altra
persona pugui llegir.

Si el text és multilingüe, revisa el bloc català amb aquesta skill i digues
clarament que els altres idiomes no han passat cap corrector.
