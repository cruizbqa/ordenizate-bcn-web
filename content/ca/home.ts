import type { HomeContent } from '../types';

export const home: HomeContent = {
    meta: {
        title: 'Organitzadora Professional a Barcelona | Ordenízate',
        description: 'Servei d\'organització professional a Barcelona. Mudances, armaris, cuines, llar i assessorament en línia. Recupera el teu temps i la teva pau mental amb sistemes d\'ordre.',
        canonical: '/',
        ogTitle: 'Ordenízate | Organització Professional',
        ogDescription: 'Transforma el teu espai, transforma la teva vida.',
        twitterTitle: 'Ordenízate | Organització Professional a Barcelona',
        imageAlt: 'Espai lluminós i ordenat',
    },
    hero: {
        badge: 'Organització professional · Servei presencial i en línia',
        badgeCta: 'Coneix-me',
        h1: {
            text: 'Organització professional de la llar ',
            accent: 'a Barcelona',
        },
        h2: 'Ordre real per a cases reals. Un bon sistema no es nota, funciona.',
        intro: [
            { text: 'Creem sistemes d\'organització pràctics, adaptats a la realitat de cada espai i dissenyats per mantenir-se en el temps.' },
            { br: 'sm' },
            { text: 'Especialistes en ' },
            { link: '/servicios/mudanzas', label: 'mudances' },
            { text: ', ' },
            { link: '/servicios/armarios', label: 'armaris' },
            { text: ', ' },
            { link: '/servicios/cocinas', label: 'cuines' },
            { text: ', ' },
            { link: '/servicios/estancias', label: 'estades' },
            { text: ' i ' },
            { link: '/servicios/infantil', label: 'organització infantil' },
            { text: '. Treballem de manera presencial i també ' },
            { link: '/servicios/online', label: 'en línia' },
            { text: '.' },
            { br: 'all' },
            { br: 'all' },
            { text: 'Amb seu a Barcelona i disponible per a projectes a tot Espanya.' },
        ],
        ctaPrimary: 'Contacte',
        ctaWhatsapp: 'WhatsApp',
        imageAlt: 'Espai lluminós i ordenat',
    },
    trust: {
        before: 'Espais organitzats a',
        place: 'Barcelona',
        after: 'i els voltants',
    },
    services: {
        heading: 'Els nostres serveis',
        intro: 'Descobreix el servei que millor s\'adapta a la teva necessitat actual.',
        cta: 'Més informació',
        items: [
            {
                href: '/servicios/mudanzas',
                title: 'MUDANCES (PRE + POST)',
                keyword: 'CONTROL',
                description: 'La mudança implica decisions, temps i desgast. Estructurem cada etapa perquè el procés sigui clar, acompanyat i sostenible.',
                bullets: [
                    'Planificació i coordinació del trasllat',
                    'Embalatge acurat i preparació',
                    'Organització i posada a punt de la llar',
                ],
            },
            {
                href: '/servicios/armarios',
                title: 'ARMARIS I VESTIDORS',
                keyword: 'FUNCIONALITAT',
                description: 'Dissenyem sistemes d\'organització personalitzats que optimitzen l\'espai, aporten claredat visual i fan que cada peça estigui accessible.',
                bullets: [
                    'Selecció conscient acompanyada',
                    'Optimització de l\'espai',
                    'Sistemes funcionals adaptats',
                ],
            },
            {
                href: '/servicios/infantil',
                title: 'INFANTIL',
                keyword: 'CURA',
                description: 'Preparació i adaptació d\'espais infantils per acompanyar cada etapa, reduint la càrrega mental familiar i facilitant la rutina diària.',
                bullets: [
                    'Preparació de l\'espai per a l\'arribada del bebè',
                    'Organització evolutiva segons el creixement',
                    'Sistemes que fomenten l\'autonomia i l\'ordre',
                ],
            },
            {
                href: '/servicios/cocinas',
                title: 'CUINES I REBOSTS',
                keyword: 'CRITERI',
                description: 'Organitzem cuina i rebost amb criteri i coherència, creant una estructura clara que facilita el dia a dia i aporta sensació d\'ordre.',
                bullets: [
                    'Categorització clara dels aliments',
                    'Unificació de formats adequats',
                    'Distribució funcional segons l\'ús',
                ],
            },
            {
                href: '/servicios/estancias',
                title: 'ESTADES',
                keyword: 'HARMONIA',
                description: 'Organització d\'espais que generen soroll visual, creant estructures clares que retornen equilibri i funcionalitat a la llar.',
                bullets: [
                    'Banys i zones de rentat',
                    'Despatxos',
                    'Trasters i emmagatzematge profund',
                ],
            },
            {
                href: '/servicios/online',
                title: 'ASSESSORAMENT EN LÍNIA',
                keyword: 'AL TEU RITME',
                description: 'Organització professional a distància, clara i estructurada, per a qui vol avançar amb autonomia però amb direcció experta.',
                bullets: [
                    'Videotrucada de diagnòstic',
                    'Pla personalitzat',
                    'Seguiment del procés',
                ],
                cta: 'Reservar assessorament',
            },
        ],
    },
    process: {
        heading: 'Com treballem',
        intro: 'Cada projecte és diferent, per això treballem amb un procés flexible, estructurat i 100% personalitzat.',
        steps: [
            { title: '1. Contacte', desc: 'Parlem per entendre les teves necessitats.' },
            { title: '2. Pla personalitzat', desc: 'Reps una proposta a mida sense compromís.' },
            { title: '3. Sessió d\'organització', desc: 'Apliquem el sistema definit i organitzem l\'espai' },
            { title: '4. Seguiment', desc: 'Resolem possibles dubtes i t\'acompanyem en l\'aplicació del sistema.' },
        ],
    },
    finalCta: {
        heading: 'Parlem?',
        text: 'Ordenízate: ordre professional adaptat a la realitat de cada llar.',
        primary: 'Reservar sessió',
        whatsapp: 'Contactar per WhatsApp',
    },
    faq: {
        heading: 'Preguntes freqüents',
        items: [
            {
                question: 'Quins serveis d\'organització ofereix Ordenízate?',
                answer: 'Ofereix serveis de mudances (pre i post), organització d\'armaris i vestidors, cuines i rebosts, estades, espais infantils i assessorament en línia.',
            },
            {
                question: 'A quina zona treballa Ordenízate?',
                answer: 'El servei presencial es presta a Barcelona i els voltants. L\'assessorament en línia està disponible per a projectes a tot Espanya.',
            },
            {
                question: 'Com és el procés de treball?',
                answer: 'Primer parlem per entendre les teves necessitats. Després reps un pla personalitzat sense compromís, organitzem l\'espai aplicant el sistema definit i fem seguiment per resoldre dubtes i mantenir l\'ordre.',
            },
            {
                question: 'Com puc demanar informació o una proposta?',
                answer: 'Pots escriure\'ns a info@ordenizate.es, contactar per WhatsApp al +34 636 75 67 84 o utilitzar el formulari de la pàgina de contacte.',
            },
        ],
    },
};
