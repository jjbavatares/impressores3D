export const cards = [
  {
    "id": "extrusor",
    "title": "Extrusor",
    "activation": "Arrossegament del filament",
    "prompts": [
      "Com agafa i mou el filament l’extrusor?",
      "Per a què serveix aquest moviment durant la impressió?"
    ],
    "concepts": [
      "rod|engran|dent",
      "agaf|empen|arrosseg|estir|mosseg",
      "aliment|dosific|avanc|empen",
      "hotend|zona calenta|filament|material|broquet"
    ],
    "extra": "bowden|extrusio directa|tub guia",
    "error": "extrusor (?:es qui )?(?:fon|escalfa|calenta)",
    "errorFeedback": "Revisa qui empeny el filament i en quin conjunt es fon.",
    "checks": [
      {
        "prompt": "Què agafa el filament?",
        "options": [
          "Una roda dentada accionada per un motor.",
          "El broquet calent.",
          "El sensor de temperatura."
        ]
      },
      {
        "prompt": "Què aporta l’extrusor al procés?",
        "options": [
          "Fa arribar filament en una quantitat controlada.",
          "Detecta quants graus té la plataforma.",
          "Refreda el plàstic quan surt."
        ]
      }
    ],
    "challenge": {
      "prompt": "El hotend és calent, però la roda dentada gira sense agafar el filament. Què passarà?",
      "options": [
        "El filament deixarà d’avançar cap a la zona calenta.",
        "El sensor deixarà de mesurar la temperatura.",
        "El material avançarà perquè el broquet estira el filament."
      ],
      "explanation": "El gir només fa avançar el filament si la roda hi transmet el moviment."
    }
  },
  {
    "id": "plataforma",
    "title": "Plataforma d’impressió",
    "activation": "Suport de la peça",
    "prompts": [
      "Com intervé la plataforma quan es diposita la primera capa?",
      "Per a què serveix la plataforma mentre es construeix la peça?"
    ],
    "concepts": [
      "capa|filament|material",
      "rep|diposit|sobre|adher|enganx",
      "sost|suport|recolz|adher|enganx|mante|subject",
      "peca|objecte|model|impress|capa"
    ],
    "extra": "lamina extraible|base calefact|pei",
    "error": "plataforma (?:es qui )?(?:fon el filament|empeny el filament)",
    "errorFeedback": "Revisa on queda recolzada la peça i quin conjunt fon el material.",
    "checks": [
      {
        "prompt": "On es diposita la primera capa?",
        "options": [
          "Sobre la superfície d’impressió.",
          "Sobre la bobina.",
          "Dins del dissipador."
        ]
      },
      {
        "prompt": "Què ha de passar amb la peça mentre es fan més capes?",
        "options": [
          "Ha de quedar recolzada i adherida a la superfície.",
          "S’ha de desenganxar cada vegada que el broquet gira.",
          "S’ha de moure lliurement sobre la base."
        ]
      }
    ],
    "challenge": {
      "prompt": "La primera capa es desenganxa i el broquet l’arrossega. Quina funció ha fallat?",
      "options": [
        "Mantenir la peça adherida a la plataforma.",
        "Mantenir filament carregat a la bobina.",
        "Mesurar la temperatura del broquet."
      ],
      "explanation": "L’adherència de la primera capa impedeix que el broquet arrossegui la peça."
    }
  },
  {
    "id": "motor",
    "title": "Motor pas a pas",
    "activation": "Accionament dels mecanismes",
    "prompts": [
      "Com gira un motor pas a pas quan rep ordres elèctriques?",
      "Què permet fer aquest tipus de gir a la impressora?"
    ],
    "concepts": [
      "gir|rot|mou",
      "pas|increment|pols|bobin",
      "precis|control|posicion|exact",
      "mou|moviment|eix|filament|mecanis|capcal"
    ],
    "extra": "corretj|cargol|bobin|micropas",
    "error": "motor (?:mesura|detecta) (?:per si sol )?la posicio (?:real|exacta)",
    "errorFeedback": "Revisa la diferència entre fer un moviment i mesurar la posició real.",
    "checks": [
      {
        "prompt": "Com es produeix el gir?",
        "options": [
          "En petits passos controlats.",
          "Sempre en una sola volta completa.",
          "Quan el ventilador arriba a la seva velocitat màxima."
        ]
      },
      {
        "prompt": "Per què convé que el gir es pugui controlar en passos?",
        "options": [
          "Per produir moviments precisos del capçal o del filament.",
          "Per escalfar més de pressa la plataforma.",
          "Per fer que el fil es refredi dins la bobina."
        ]
      }
    ],
    "challenge": {
      "prompt": "La placa ordena 100 passos, però el mecanisme queda encallat. Què podem afirmar?",
      "options": [
        "S’han ordenat 100 passos, però el desplaçament real pot ser inferior.",
        "El mecanisme segur que s’ha desplaçat els 100 passos.",
        "El motor ha mesurat automàticament la distància que faltava."
      ],
      "explanation": "En un muntatge sense sensor de posició, una ordre de moviment no confirma que s’hagi executat."
    }
  },
  {
    "id": "control",
    "title": "Sistema de control",
    "activation": "Coordinació de la impressora",
    "prompts": [
      "Quina informació rep i processa la placa de control?",
      "Què fa la placa amb aquesta informació? Posa un exemple."
    ],
    "concepts": [
      "rep|llegeix|process|interpret|execut|analitz",
      "ordre|instrucc|sensor|lectur|codi",
      "orden|envi|coord|regul|control|decid",
      "motor|calef|escalf|ventil|moviment|temperatur"
    ],
    "extra": "g-code|gcode|microprogram|firmware",
    "error": "pantalla (?:controla directament|alimenta) els motors",
    "errorFeedback": "Distingeix què mostra la pantalla i què ordena la placa.",
    "checks": [
      {
        "prompt": "Què rep la placa de control?",
        "options": [
          "Ordres d’impressió i senyals dels sensors.",
          "Només el plàstic que surt del broquet.",
          "Les restes de la purga."
        ]
      },
      {
        "prompt": "Què fa la placa després de processar la informació?",
        "options": [
          "Coordina elements com els motors i els calefactors.",
          "Substitueix la bobina quan es buida.",
          "Neteja físicament el broquet."
        ]
      }
    ],
    "challenge": {
      "prompt": "Un sensor indica que no hi ha filament i la impressora fa una pausa. Qui pren la decisió de fer la pausa?",
      "options": [
        "El sistema de control, que interpreta el senyal del sensor.",
        "El sensor, perquè talla directament l’alimentació de la impressora.",
        "La pantalla, perquè mostra l’avís."
      ],
      "explanation": "El sensor detecta l’absència, la placa decideix l’acció i la pantalla pot mostrar l’avís."
    }
  },
  {
    "id": "carrega",
    "title": "Sistema de càrrega del filament",
    "activation": "Càrrega del material",
    "prompts": [
      "Descriu el recorregut del filament des de la bobina fins a l’extrusor.",
      "Per a què serveix carregar el filament abans de començar?"
    ],
    "concepts": [
      "bobin|rodet",
      "extrusor|entrada|guia|desenrotll|tub",
      "prepar|disponib|aliment|introdu|arrib|llest|pont",
      "filament|material|imprim|impress|extrusor"
    ],
    "extra": "motoritzat|purga|manual|sensor|tub ptfe",
    "error": "suport (?:de la )?bobina (?:fon el filament|dosifica el filament)",
    "errorFeedback": "Revisa què fa el suport i qui dosifica el filament durant la impressió.",
    "checks": [
      {
        "prompt": "Quin recorregut ha de seguir el filament?",
        "options": [
          "De la bobina a l’entrada de l’extrusor, pels punts de guia previstos.",
          "De la plataforma a la bobina.",
          "Del broquet al ventilador."
        ]
      },
      {
        "prompt": "Què aconseguim carregant-lo?",
        "options": [
          "Deixar material preparat per iniciar la impressió.",
          "Canviar l’altura de la primera capa.",
          "Mesurar la resolució horitzontal de la peça."
        ]
      }
    ],
    "challenge": {
      "prompt": "La bobina està posada, però el filament encara no ha arribat a l’entrada de l’extrusor. Què cal fer per preparar la impressió?",
      "options": [
        "Completar el recorregut de càrrega fins que l’extrusor el pugui agafar.",
        "Engegar el ventilador de capa perquè arrossegui el filament.",
        "Apujar la plataforma fins que arribi a la bobina."
      ],
      "explanation": "El suport sosté la bobina, però el material ha d’arribar fins al mecanisme que l’arrossegarà."
    }
  },
  {
    "id": "temperatura",
    "title": "Sensor de temperatura",
    "activation": "Control de temperatura",
    "prompts": [
      "Què mesura el sensor i en quina part es pot utilitzar?",
      "Què fa la impressora amb el valor que rep del sensor?"
    ],
    "concepts": [
      "mesur|detect|llegeix|monitor|comprov|diu|indica",
      "temperatur|graus|calent|fred",
      "regul|ajust|control|compar|mes o menys|mant|decid|activ|apag",
      "temperatur|calef|escalf|resisten|potenc|calor|graus"
    ],
    "extra": "resistencia electrica|dos sensors|un altre sensor",
    "error": "termistor (?:escalfa|calenta|fon)|sensor (?:escalfa|calenta) el|accion\\w* el termistor.{0,30}(?:puj|elev|escalf)|termistor no (?:mesura|detecta) la temperatura",
    "errorFeedback": "Revisa quin element mesura la temperatura i quin aporta calor.",
    "checks": [
      {
        "prompt": "Quina dada rep la placa d’un termistor?",
        "options": [
          "La temperatura mesurada al lloc on és instal·lat.",
          "La temperatura que ha triat l’usuari al menú.",
          "La quantitat de filament de la bobina."
        ]
      },
      {
        "prompt": "Què fa la placa amb aquesta lectura?",
        "options": [
          "La compara amb el valor programat per regular l’escalfament.",
          "La pren com a nou objectiu sense actuar sobre el calefactor.",
          "La fa servir per mesurar l’altura de la capa."
        ]
      }
    ],
    "challenge": {
      "prompt": "El hotend s’ha programat a 210 °C i el sensor en mesura 185 °C. Què ha de fer la placa?",
      "options": [
        "Mantenir l’escalfament actiu i continuar llegint el sensor.",
        "Reduir la potència del calefactor i esperar que es refredi.",
        "Canviar la temperatura programada a 185 °C."
      ],
      "explanation": "La lectura és inferior a la temperatura programada. La placa ha de seguir aportant calor fins a acostar-s’hi."
    }
  },
  {
    "id": "eixos",
    "title": "Eixos X, Y i Z",
    "activation": "Moviment en tres dimensions",
    "prompts": [
      "Quins eixos intervenen mentre el broquet dibuixa una capa i en quin pla es mou?",
      "Quin eix canvia l’altura relativa per passar a una altra capa?"
    ],
    "concepts": [
      "x",
      "y",
      "z",
      "altur|vertical|alcad|capa"
    ],
    "extra": "corexy|corretj|capcal|plataforma",
    "error": "z (?:dibuixa|es el que dibuixa) (?:el contorn horitzontal|el pla horitzontal)",
    "errorFeedback": "Distingeix entre moure’s dins de la capa i canviar-ne l’altura.",
    "checks": [
      {
        "prompt": "Quins eixos tracen el contorn d’una mateixa capa?",
        "options": [
          "X i Y.",
          "Y i Z.",
          "Z i l’eix de la bobina."
        ]
      },
      {
        "prompt": "Quin eix canvia l’altura entre dues capes?",
        "options": [
          "Z.",
          "X.",
          "Y."
        ]
      }
    ],
    "challenge": {
      "prompt": "La impressora dibuixa bé el contorn, però el broquet i la plataforma mantenen la mateixa altura relativa durant totes les capes. Quin moviment cal revisar?",
      "options": [
        "El moviment de l’eix Z.",
        "El moviment simultani dels eixos X i Y.",
        "El gir de la bobina, que defineix l’altura de la peça."
      ],
      "explanation": "Els eixos X i Y ja permeten dibuixar el contorn. Z ha de canviar l’altura relativa entre capes."
    }
  },
  {
    "id": "resolucio",
    "title": "Resolució d’impressió",
    "activation": "Qualitat del detall",
    "prompts": [
      "Què ens indica la resolució d’una impressió 3D?",
      "Com afecta una altura de capa més petita al detall vertical?"
    ],
    "concepts": [
      "detall|precis|definicio",
      "petit|fin|reprodu|disting|forma|peca|qualitat",
      "fina|fi\\b|prim|petit|baix|menor|redu|menys gruix",
      "detall|esglaon|grao|suau|llisa|curv|llis"
    ],
    "extra": "temps|broquet|amplada|pendents",
    "error": "capes mes gruixudes (?:donen|tenen) mes detall vertical",
    "errorFeedback": "Revisa quin gruix de capa permet reproduir els esglaons més fins.",
    "checks": [
      {
        "prompt": "Amb què es relaciona la resolució?",
        "options": [
          "Amb el detall petit que es pot reproduir.",
          "Amb les dimensions totals màximes de qualsevol peça.",
          "Amb la temperatura de fusió del filament."
        ]
      },
      {
        "prompt": "Quin efecte poden tenir capes més fines?",
        "options": [
          "Un detall vertical més fi.",
          "Un canvi de color del material.",
          "Una peça necessàriament més gran."
        ]
      }
    ],
    "challenge": {
      "prompt": "Amb el mateix material i broquet, quin ajust acostuma a deixar esglaons menys visibles en una pendent?",
      "options": [
        "Una altura de capa de 0,10 mm.",
        "Una altura de capa de 0,25 mm.",
        "Qualsevol altura de capa dona el mateix resultat."
      ],
      "explanation": "Amb 0,10 mm els increments verticals són més petits. Això permet aproximar millor la pendent."
    }
  },
  {
    "id": "refrigeracio",
    "title": "Sistema de refrigeració",
    "activation": "Refrigeració del taller",
    "prompts": [
      "Quina zona refreda el ventilador del dissipador i per què?",
      "Què refreda el ventilador de capa i per a què?"
    ],
    "concepts": [
      "dissip|part freda|part alta|superior|refriger",
      "hotend|filament|estov|freda|fred|prematur|massa aviat",
      "capa|plastic|material|filament",
      "diposit|impress|acabat|solid|forma|sort|pe[cç]a"
    ],
    "extra": "pont|geometri|velocitat|intensitat",
    "error": "ventilador de capa refreda (?:el dissipador|la part freda del hotend)",
    "errorFeedback": "Identifica cap a on dirigeix l’aire cadascun dels dos ventiladors.",
    "checks": [
      {
        "prompt": "Què protegeix el ventilador del dissipador?",
        "options": [
          "El recorregut fred del filament abans que arribi a la zona calenta.",
          "La bobina, perquè giri més ràpid.",
          "La peça acabada, perquè es desenganxi sola."
        ]
      },
      {
        "prompt": "Què refreda el ventilador de capa?",
        "options": [
          "El plàstic acabat de dipositar.",
          "La font d’alimentació.",
          "El filament abans d’entrar a l’extrusor."
        ]
      }
    ],
    "challenge": {
      "prompt": "S’ha de fer un pont i el filament acabat de dipositar es deforma mentre és tou. Quina refrigeració cal revisar?",
      "options": [
        "La que dirigeix aire a la capa impresa.",
        "La que manté freda l’entrada del hotend.",
        "La de la font d’alimentació."
      ],
      "explanation": "Aquí cal ajudar el plàstic dipositat a conservar la forma mentre se solidifica."
    }
  },
  {
    "id": "alimentacio",
    "title": "Font d’alimentació",
    "activation": "Alimentació elèctrica",
    "prompts": [
      "Què fa la font amb l’electricitat que rep de la xarxa?",
      "A quins elements proporciona energia? Posa un exemple."
    ],
    "concepts": [
      "adapt|transform|convert|redu|canvi",
      "xarxa|corrent|tensio|volt|electric",
      "aliment|subministr|don|proporcion|energia",
      "placa|motor|calef|escalf|component|impress"
    ],
    "extra": "24 v|corrent continu|tensio continua|alterna",
    "error": "font (?:ordena|decideix) (?:el moviment|com es mouen els motors)",
    "errorFeedback": "Revisa què subministra la font i qui dona les ordres de moviment.",
    "checks": [
      {
        "prompt": "Què proporciona la font a la màquina?",
        "options": [
          "Electricitat a una tensió adequada per als components.",
          "Ordres sobre el recorregut del broquet.",
          "Filament dosificat a l’extrusor."
        ]
      },
      {
        "prompt": "Quin element pot rebre energia de la font?",
        "options": [
          "El calefactor.",
          "Una instrucció del G-code.",
          "El filament de fora de la màquina."
        ]
      }
    ],
    "challenge": {
      "prompt": "La pantalla s’encén, però el motor no rep l’ordre de girar. Quina diferència cal tenir clara?",
      "options": [
        "La font aporta energia i el sistema de control envia les ordres.",
        "La font decideix el gir i la placa transforma el corrent de xarxa.",
        "La pantalla alimenta el motor i la font hi envia les instruccions."
      ],
      "explanation": "L’energia elèctrica i les ordres de control compleixen funcions diferents."
    }
  },
  {
    "id": "calibratge",
    "title": "Calibratge automàtic de la plataforma",
    "activation": "Calibratge de la primera capa",
    "prompts": [
      "Com pren mesures el sistema de calibratge automàtic?",
      "Què fa amb aquestes mesures perquè la primera capa quedi bé?"
    ],
    "concepts": [
      "sonda|sensor|mesur|toc|contacte",
      "punt|malla|superficie|base|plataform",
      "compens|ajust|correg|varia|adapt|modifi",
      "altur|distanc|separ|capa|broquet|nivell"
    ],
    "extra": "malla|eix z|z offset|sensor inductiu",
    "error": "calibratge (?:escalfa la plataforma|fon el filament)|la malla (?:doblega|redreca fisicament)",
    "errorFeedback": "Revisa si el sistema pren mesures de la superfície o si canvia físicament la plataforma.",
    "checks": [
      {
        "prompt": "On pren mesures una calibració per malla?",
        "options": [
          "En diversos punts de la superfície.",
          "Només dins de la bobina.",
          "A la pantalla, sense mirar la plataforma."
        ]
      },
      {
        "prompt": "Per a què fa servir les mesures?",
        "options": [
          "Per compensar diferències d’altura entre el broquet i la base.",
          "Per escollir el color del filament.",
          "Per calcular el material que queda a la bobina."
        ]
      }
    ],
    "challenge": {
      "prompt": "Al centre de la plataforma, el broquet queda més a prop que als extrems. Què pot fer la impressora amb una malla?",
      "options": [
        "Compensar l’altura del broquet segons el punt del recorregut.",
        "Doblegar automàticament la plataforma fins que quedi plana.",
        "Fer girar la bobina més de pressa al centre."
      ],
      "explanation": "La malla permet corregir la separació amb la trajectòria, encara que la forma de la base sigui la mateixa."
    }
  },
  {
    "id": "presencia",
    "title": "Sensor de presència de filament",
    "activation": "Avís de falta de material",
    "prompts": [
      "Què detecta aquest sensor en el recorregut del filament?",
      "Què pot fer la impressora si el sensor indica que s’ha acabat el filament?"
    ],
    "concepts": [
      "detect|presenc|absenc|comprov|sap|diu",
      "filament|material|fil",
      "paus|atur|avis|advert|deman|parar",
      "filament|material|impress|peca|carreg|usuari"
    ],
    "extra": "optic|infraroig|moviment|interruptor",
    "error": "sensor (?:compta|calcula|mesura) (?:exactament )?(?:els metres|quants metres|la longitud)",
    "errorFeedback": "Revisa què pot saber un sensor de presència situat en un punt del recorregut.",
    "checks": [
      {
        "prompt": "Què detecta un sensor de presència?",
        "options": [
          "Si hi ha filament al punt on és instal·lat.",
          "Quants metres exactes queden sempre a la bobina.",
          "Quina temperatura té el broquet."
        ]
      },
      {
        "prompt": "Què pot fer la impressora quan deixa de detectar filament?",
        "options": [
          "Fer una pausa i avisar que cal carregar-ne.",
          "Continuar com si encara hi hagués material.",
          "Canviar l’altura de capa."
        ]
      }
    ],
    "challenge": {
      "prompt": "La bobina encara sembla plena, però el filament s’ha trencat abans d’arribar al sensor i aquest ja no en detecta. Què ha de fer la màquina?",
      "options": [
        "Pausar i avisar de falta de filament al recorregut.",
        "Continuar perquè una bobina plena garanteix que arriba filament.",
        "Pujar la temperatura fins que el sensor el detecti."
      ],
      "explanation": "El sensor observa un punt del recorregut, no el contingut complet de la bobina."
    }
  },
  {
    "id": "interficie",
    "title": "Pantalla tàctil o interfície gràfica",
    "activation": "Comandament del taller",
    "prompts": [
      "Quina informació pot mostrar la pantalla o interfície?",
      "Què permet fer a la persona que controla la impressora?"
    ],
    "concepts": [
      "mostr|visual|indic|veure|pantalla|lleg",
      "avis|estat|progr|temperatur|error|dades",
      "don|envi|selecc|deman|tri|fer|control|inici|paus",
      "ordre|fitxer|paus|atur|impress|menu"
    ],
    "extra": "tactil|boton|roda|web",
    "error": "pantalla (?:mou directament|alimenta) els motors|pantalla detecta (?:per si sola )?el filament",
    "errorFeedback": "Distingeix entre mostrar o demanar una acció i executar-la.",
    "checks": [
      {
        "prompt": "Què es pot consultar a la interfície?",
        "options": [
          "L’estat de la impressió i els avisos.",
          "La temperatura sense que hi hagi cap sensor.",
          "La forma interna d’un motor sense obrir-lo."
        ]
      },
      {
        "prompt": "Què pot fer l’usuari des de la pantalla?",
        "options": [
          "Seleccionar un fitxer o demanar una pausa.",
          "Donar energia directament al calefactor.",
          "Mesurar la temperatura amb el dit sobre la pantalla."
        ]
      }
    ],
    "challenge": {
      "prompt": "En prémer «Pausa» al menú, com viatja l’ordre?",
      "options": [
        "La interfície recull l’ordre i el control la fa executar.",
        "La pantalla reté físicament el capçal.",
        "El sensor de temperatura tria si l’usuari pot prémer el botó."
      ],
      "explanation": "La interfície rep l’acció de l’usuari i el sistema de control ordena la pausa."
    }
  },
  {
    "id": "diagnostic",
    "title": "Sistema d’autodiagnòstic",
    "activation": "Comprovació de la maquinària",
    "prompts": [
      "Què comprova l’autodiagnòstic? Posa un exemple.",
      "Què fa quan detecta un resultat inesperat?"
    ],
    "concepts": [
      "comprov|prov|test|verific|diagnostic",
      "ventil|motor|eix|sensor|calef|escalf|component",
      "avis|mostr|inform|report|alert|indic",
      "error|anom|error|problema|fall|result|incid|avari"
    ],
    "extra": "menu|configur|usuari|codi d'error",
    "error": "autodiagnostic (?:repara automaticament|arregla totes)",
    "errorFeedback": "Distingeix entre detectar una anomalia i reparar-la.",
    "checks": [
      {
        "prompt": "Quina feina pot fer l’autodiagnòstic?",
        "options": [
          "Provar si un ventilador respon a una ordre.",
          "Canviar físicament un motor trencat.",
          "Afegir filament a una bobina buida."
        ]
      },
      {
        "prompt": "Per què avisa si un component falla una prova?",
        "options": [
          "Per ajudar a trobar què s’ha de revisar.",
          "Per demostrar que el component ja està reparat.",
          "Per modificar el fitxer de la peça."
        ]
      }
    ],
    "challenge": {
      "prompt": "L’autodiagnòstic diu que el ventilador no gira durant una prova. Quina conclusió és correcta?",
      "options": [
        "Hi ha una incidència que s’ha de revisar. L’avís no determina per si sol la causa exacta.",
        "El ventilador ja s’ha reparat automàticament.",
        "El motor pas a pas de l’eix Z està espatllat segur."
      ],
      "explanation": "Una prova fallida orienta la revisió. No identifica sempre la causa exacta ni repara l’avaria."
    }
  },
  {
    "id": "tall",
    "title": "Mecanisme de tall de filament",
    "activation": "Canvi de filament",
    "prompts": [
      "Amb què i com es talla el filament a les impressores que tenen aquest mecanisme?",
      "En quina operació és útil tallar-lo?"
    ],
    "concepts": [
      "fulla|ganivet|cuchill|palanca",
      "tall|seccion|part|separ",
      "canvi|retir|treu|descarreg|extreu",
      "filament|material|color|tram"
    ],
    "extra": "palanca|ams|automat|purga",
    "error": "tallador (?:purga|expulsa) (?:el )?(?:plastic fos|filament fos)",
    "errorFeedback": "Revisa la diferència entre el tall amb una fulla i el material fos que surt durant la purga.",
    "checks": [
      {
        "prompt": "Què secciona el filament?",
        "options": [
          "Una fulla que travessa el recorregut del filament.",
          "El sensor de temperatura.",
          "La superfície d’impressió."
        ]
      },
      {
        "prompt": "Quan és útil el tall?",
        "options": [
          "Quan cal retirar el tram anterior i canviar de material.",
          "Quan cal comparar la temperatura mesurada amb la programada.",
          "Quan cal mesurar l’altura de la base."
        ]
      }
    ],
    "challenge": {
      "prompt": "El taller canvia de blau a groc. El sistema ha retirat el fil blau, però encara surt plàstic blau del broquet. Què cal fer?",
      "options": [
        "Purgar el broquet per expulsar la resta de plàstic fos.",
        "Tallar una altra vegada el fil blau ja retirat perquè s’esborri el color del broquet.",
        "Aturar el ventilador perquè el filament groc arribi abans."
      ],
      "explanation": "El tall permet retirar el fil sòlid. La purga elimina el plàstic que queda dins del broquet."
    }
  },
  {
    "id": "residus",
    "title": "Sistema de recollida de residus",
    "activation": "Recollida del material de purga",
    "prompts": [
      "D’on provenen els residus de purga i com es recullen?",
      "Per a què serveix fer sortir els residus de la zona d’impressió?"
    ],
    "concepts": [
      "purg|expul|sobrant|residu|broquet",
      "canal|recoll|conten|recip|fora|safata",
      "evit|mant|separ|fora|net|retir",
      "peca|residu|zona|impress|material|plastic|filament"
    ],
    "extra": "canvi de color|diferent color|netejador|inici|canvi de material",
    "error": "(?:canaleta|recipient) (?:recicla|fon de nou|alimenta)",
    "errorFeedback": "Revisa si el sistema recull el residu o el converteix en nou filament.",
    "checks": [
      {
        "prompt": "Què pot fer la canaleta de purga?",
        "options": [
          "Conduir el residu expulsat cap a fora de la zona d’impressió.",
          "Tornar a fondre el residu i convertir-lo en filament.",
          "Mantenir la bobina carregada a l’extrusor."
        ]
      },
      {
        "prompt": "Quin és l’objectiu de recollir aquests residus?",
        "options": [
          "Evitar que se situïn sobre la peça o a la zona d’impressió.",
          "Augmentar el detall de cada capa canviant l’eix Z.",
          "Decidir la temperatura programada."
        ]
      }
    ],
    "challenge": {
      "prompt": "Després de diversos canvis de color, hi ha restes de purga al costat del broquet i a la plataforma. Què cal revisar?",
      "options": [
        "El recorregut que hauria de conduir i recollir els residus fora de la zona d’impressió.",
        "El sensor de presència per saber quants metres queden.",
        "El motor de l’eix Z per augmentar la resolució."
      ],
      "explanation": "Les restes de purga han de sortir de la zona on s’està construint la peça, a través del sistema de recollida previst."
    }
  },
  {
    "id": "hotend",
    "title": "Hotend o conjunt calent del capçal",
    "activation": "Fusió i sortida del filament",
    "prompts": [
      "Què li passa al filament dins del hotend i per on surt?",
      "Per a què serveix aquest conjunt quan es construeix una capa?"
    ],
    "concepts": [
      "escalf|fon|fus|calent|estov",
      "broquet|boquill|orifici|sort",
      "diposit|aplic|form|constru|imprim|extrud|extrus",
      "capa|peca|plastic|material|filament"
    ],
    "extra": "termistor|dissipador|barrera termica|bloc calefactor",
    "error": "hotend (?:es qui )?empeny el filament (?:amb|mitjancant) (?:una |les )?rod|termistor (?:escalfa|fon)",
    "errorFeedback": "Revisa qui empeny el filament, qui escalfa i per on surt el material.",
    "checks": [
      {
        "prompt": "Què passa a la zona calenta del hotend?",
        "options": [
          "El filament s’escalfa fins que pot sortir fos pel broquet.",
          "El filament s’enrotlla per tornar a la bobina.",
          "La plataforma canvia d’altura sense moure cap eix."
        ]
      },
      {
        "prompt": "Què aporta el broquet a la impressió?",
        "options": [
          "Dirigeix la sortida del plàstic fos cap a la capa.",
          "Arrossega el filament sòlid fent girar rodes dentades.",
          "Decideix la temperatura programada."
        ]
      }
    ],
    "challenge": {
      "prompt": "L’extrusor empeny el filament però el calefactor del hotend encara està fred. Quina funció falta per poder dipositar material?",
      "options": [
        "Escalfar el filament perquè es pugui extrudir pel broquet.",
        "Fer baixar més la plataforma perquè el plàstic es fongui.",
        "Fer girar la bobina al revés perquè el material surti calent."
      ],
      "explanation": "Empènyer el filament no és suficient. Cal que la zona calenta permeti que el material passi pel broquet."
    }
  }
];
