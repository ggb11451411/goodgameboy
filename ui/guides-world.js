// Localized collection and guide routes share the lobby catalogue and one static entry per language.
;(() => {
  'use strict'
  const locale=globalThis.GGBLocale
  if(!locale||typeof libraryOrder==='undefined'||!globalThis.GGBLibrary)return
  const code=locale.get(), translations=globalThis.GGBLibrary[code]
  if(!translations)return
  const copy={
  "es": {
    "home": "Inicio",
    "guide": "Guía",
    "play": "Jugar",
    "back": "Volver a Good Game Boy",
    "topics": "Colecciones",
    "picks": "Por dónde empezar",
    "browse": "Explorar juegos",
    "how": "Cómo jugar",
    "tip": "Un consejo para tu partida",
    "next": "Más juegos",
    "practice": "Tres retos para llegar a 24",
    "rules": "Usa cada número una vez. Toca una fila para ver una solución.",
    "players": " jug.",
    "filters": [
      "Todos",
      "En solitario",
      "Misma pantalla",
      "En línea",
      "Cooperativo",
      "Duelo"
    ],
    "links": [
      "Guías de juego",
      "2 jugadores",
      "Multijugador en línea",
      "Una pantalla",
      "Soulslike",
      "Sin anuncios",
      "Cálculo y lógica"
    ],
    "pages": [
      [
        "Guías y consejos para jugar",
        "Toca una portada para consultar las reglas y los consejos. El botón de reproducción te lleva directamente al juego."
      ],
      [
        "Juegos para dos, en equipo o cara a cara",
        "Descifren un mensaje de radio en la misma pantalla o usen dos dispositivos para batirse en duelo o escapar juntos."
      ],
      [
        "Juegos en línea con código de sala",
        "Una persona elige el juego y comparte el código de cinco cifras. El resto puede unirse desde la página de inicio introduciendo el código y confirmando el juego."
      ],
      [
        "Juegos para dos y para grupos en una pantalla",
        "Con un solo teléfono pueden cubrirse en combate, jugar frente a frente o turnarse para dibujar mientras el grupo adivina."
      ],
      [
        "Soulslike en el navegador",
        "Busca atajos en un barco hundido, explora mazmorras en pareja o aprende a desviar golpes bajo los arces rojos."
      ],
      [
        "Juegos sin anuncios",
        "Trágate una ciudad en tres minutos, sal de pesca o defiende un faro sin pausas publicitarias."
      ],
      [
        "El juego del 24 y otros retos de lógica",
        "¿Puedes obtener 24 usando 2, 5, 8 y 9 una vez cada uno? Prueba con dos restas. Después, escapa de un bucle temporal o juega a cerrar cuadrados."
      ]
    ]
  },
  "pt": {
    "home": "Início",
    "guide": "Guia",
    "play": "Jogar",
    "back": "Voltar ao Good Game Boy",
    "topics": "Coleções",
    "picks": "Por onde começar",
    "browse": "Explorar jogos",
    "how": "Como jogar",
    "tip": "Dica para a partida",
    "next": "Mais jogos",
    "practice": "Três desafios para chegar a 24",
    "rules": "Use cada número uma vez. Toque em uma linha para revelar uma solução.",
    "players": " jog.",
    "filters": [
      "Todos",
      "Solo",
      "Mesma tela",
      "Online",
      "Cooperativo",
      "Duelo"
    ],
    "links": [
      "Guias de jogos",
      "2 jogadores",
      "Multijogador online",
      "Uma tela",
      "Soulslike",
      "Sem anúncios",
      "Cálculo e lógica"
    ],
    "pages": [
      [
        "Guias e dicas de jogos",
        "Toque na capa para ver as regras e as dicas ou aperte o botão de jogar para ir direto ao jogo."
      ],
      [
        "Jogos para dois em dupla ou em duelo",
        "Desvendem um enigma de rádio na mesma tela ou usem dois aparelhos para disputar um duelo ou planejar uma fuga."
      ],
      [
        "Jogos online com código de sala",
        "Uma pessoa escolhe o jogo e compartilha o código de cinco dígitos. As outras entram na sala pela página inicial, digitam o código e confirmam o jogo."
      ],
      [
        "Jogos para dois e para grupos na mesma tela",
        "Basta um celular para uma missão em dupla, um duelo na mesa ou uma rodada de desenho e adivinhação."
      ],
      [
        "Jogos soulslike no navegador",
        "Abra atalhos pelos destroços de um navio, explore masmorras em dupla ou treine a aparar golpes sob as folhas vermelhas."
      ],
      [
        "Jogos sem anúncios",
        "Engula uma cidade em três minutos, vá pescar ou defenda um farol sem pausas para anúncios."
      ],
      [
        "Jogo do 24 e desafios de lógica",
        "Consegue chegar a 24 usando 2, 5, 8 e 9 uma vez cada? Tente duas subtrações. Depois, escape de um ciclo temporal ou dispute uma partida de pontinhos."
      ]
    ]
  },
  "fr": {
    "home": "Accueil",
    "guide": "Guide",
    "play": "Jouer",
    "back": "Retour à Good Game Boy",
    "topics": "Collections",
    "picks": "Par où commencer ?",
    "browse": "Parcourir les jeux",
    "how": "Comment jouer",
    "tip": "Conseil pour la partie",
    "next": "D’autres jeux à découvrir",
    "practice": "Trois défis pour obtenir 24",
    "rules": "Utilisez chaque nombre une seule fois. Touchez une ligne pour révéler une solution.",
    "players": " j.",
    "filters": [
      "Tous",
      "Solo",
      "Même écran",
      "En ligne",
      "Coopération",
      "Duel"
    ],
    "links": [
      "Guides de jeu",
      "2 joueurs",
      "Multijoueur en ligne",
      "Un seul écran",
      "Soulslike",
      "Sans publicité",
      "Calcul et logique"
    ],
    "pages": [
      [
        "Guides et astuces de jeu",
        "Touchez une couverture pour consulter les règles et les astuces, ou appuyez sur le bouton de lecture pour jouer directement."
      ],
      [
        "Jeux à deux en coopération ou en duel",
        "Déchiffrez un signal radio sur le même écran ou utilisez deux appareils pour vous affronter ou vous évader ensemble."
      ],
      [
        "Jeux en ligne avec code de salon",
        "Une personne choisit le jeu et partage un code à cinq chiffres. Les autres rejoignent le salon depuis la page d’accueil en saisissant le code puis en confirmant le jeu."
      ],
      [
        "Jeux à deux ou en groupe sur un seul écran",
        "Un seul téléphone suffit pour partir en mission à deux, s’affronter à table ou dessiner à tour de rôle pour faire deviner un mot."
      ],
      [
        "Jeux de type soulslike sur navigateur",
        "Trouvez des raccourcis dans une épave, explorez un donjon à deux ou peaufinez vos parades sous les érables rouges."
      ],
      [
        "Jeux sans publicité",
        "Engloutissez une ville en trois minutes, partez à la pêche ou protégez un phare sans pause publicitaire."
      ],
      [
        "Jeu du 24 et énigmes de logique",
        "Pouvez-vous obtenir 24 avec 2, 5, 8 et 9 en utilisant chaque nombre une fois ? Essayez deux soustractions, puis échappez-vous d’une boucle temporelle ou jouez aux petits carrés."
      ]
    ]
  },
  "de": {
    "home": "Start",
    "guide": "Anleitung",
    "play": "Spielen",
    "back": "Zurück zu Good Game Boy",
    "topics": "Sammlungen",
    "picks": "Zum Einstieg",
    "browse": "Spiele entdecken",
    "how": "So spielst du",
    "tip": "Tipp für die nächste Runde",
    "next": "Weitere Spiele",
    "practice": "Drei Aufgaben mit dem Ergebnis 24",
    "rules": "Verwende jede Zahl genau einmal. Tippe auf die Reihe, um eine Lösung zu sehen.",
    "players": " Pers.",
    "filters": [
      "Alle",
      "Solo",
      "Ein Bildschirm",
      "Online",
      "Koop",
      "Duell"
    ],
    "links": [
      "Anleitungen",
      "Für zwei",
      "Online-Mehrspieler",
      "Ein Bildschirm",
      "Soulslikes",
      "Ohne Werbung",
      "Mathe und Logik"
    ],
    "pages": [
      [
        "Spielanleitungen und Tipps",
        "Tippe auf ein Cover, um die Regeln und Tipps zu lesen. Mit der Wiedergabetaste startest du das Spiel direkt."
      ],
      [
        "Spiele für zwei im Team oder im Duell",
        "Entschlüsselt gemeinsam einen Funkspruch auf einem Bildschirm oder spielt auf zwei Geräten gegeneinander oder als Fluchtteam."
      ],
      [
        "Online zusammen spielen mit Raumcode",
        "Eine Person wählt ein Spiel und teilt den fünfstelligen Raumcode. Alle anderen können auf der Startseite dem Raum beitreten, den Code eingeben und das Spiel bestätigen."
      ],
      [
        "Spiele für zwei und Gruppen an einem Bildschirm",
        "Ein Handy reicht für einen gemeinsamen Einsatz, ein Duell am Tisch oder eine Runde Zeichnen und Raten."
      ],
      [
        "Soulslikes für den Browser",
        "Entdecke Abkürzungen im Schiffswrack, erkunde zu zweit ein Verlies oder übe unter rotem Ahornlaub das Parieren."
      ],
      [
        "Spiele ohne Werbung",
        "Verschlinge in drei Minuten eine Stadt, wirf die Angel aus oder verteidige einen Leuchtturm ganz ohne Werbepausen."
      ],
      [
        "Rechne bis 24 und löse Logikrätsel",
        "Schaffst du es, mit 2, 5, 8 und 9 auf 24 zu kommen? Verwende jede Zahl einmal und bilde zwei Differenzen. Danach warten eine Zeitschleife und Käsekästchen."
      ]
    ]
  },
  "ja": {
    "home": "ホーム",
    "guide": "遊び方",
    "play": "遊ぶ",
    "back": "Good Game Boy に戻る",
    "topics": "特集",
    "picks": "まずはこの3本",
    "browse": "ゲームを探す",
    "how": "遊び方",
    "tip": "攻略のヒント",
    "next": "ほかのおすすめ",
    "practice": "24を作る練習問題",
    "rules": "4つの数字を1回ずつ使って24を作ろう。数字の列をタップすると解答例が見られます。",
    "players": "人",
    "filters": [
      "すべて",
      "1人用",
      "同じ画面",
      "オンライン",
      "協力",
      "対戦"
    ],
    "links": [
      "ゲームガイド",
      "2人用",
      "オンライン",
      "同じ画面",
      "ソウルライク",
      "広告なし",
      "計算と論理"
    ],
    "pages": [
      [
        "ゲームの遊び方と攻略のヒント",
        "表紙をタップするとルールや攻略のヒントを確認できます。すぐに遊びたいときは再生ボタンをどうぞ。"
      ],
      [
        "2人で協力・対戦できるゲーム",
        "同じ画面で無線の謎を解いたり、別々の端末で一騎打ちや脱出に挑んだりできます。"
      ],
      [
        "ルームコードでオンラインプレイ",
        "1人がゲームを選び、5桁のルームコードを共有します。ほかの人はホームからルームに参加し、コードを入力してゲームを確認しましょう。"
      ],
      [
        "1台で遊べる2人用・パーティーゲーム",
        "スマホ1台で協力ミッションに挑戦。テーブルを挟んで対戦したり、交代で絵を描いてお題を当てたりすることもできます。"
      ],
      [
        "ブラウザで遊べるソウルライク",
        "難破船で近道を探し、仲間と迷宮に挑み、紅葉の下で敵の一撃を弾くタイミングをつかもう。"
      ],
      [
        "広告なしで遊べるゲーム",
        "3分で街を丸ごとのみ込むか、のんびり釣りに出るか、灯台を守り抜くか。広告でプレイが中断することはありません。"
      ],
      [
        "24を作る計算ゲームと論理パズル",
        "2、5、8、9を1回ずつ使って24を作れますか？ 引き算を2回使ってみよう。解けたらタイムループやドット＆ボックスにも挑戦。"
      ]
    ]
  },
  "ko": {
    "home": "홈",
    "guide": "가이드",
    "play": "플레이",
    "back": "Good Game Boy로 돌아가기",
    "topics": "모음",
    "picks": "처음이라면 이 세 가지부터",
    "browse": "게임 둘러보기",
    "how": "게임 방법",
    "tip": "플레이 팁",
    "next": "다른 추천 게임",
    "practice": "24 만들기 연습 문제",
    "rules": "각 숫자를 한 번씩 사용하세요. 숫자 줄을 누르면 풀이를 볼 수 있어요.",
    "players": "명",
    "filters": [
      "전체",
      "혼자",
      "한 화면",
      "온라인",
      "협동",
      "대결"
    ],
    "links": [
      "게임 가이드",
      "2인용",
      "온라인 멀티플레이",
      "한 화면",
      "소울라이크",
      "광고 없음",
      "수학과 논리"
    ],
    "pages": [
      [
        "게임 방법과 공략 팁",
        "표지를 누르면 규칙과 공략을 볼 수 있어요. 바로 시작하려면 재생 버튼을 누르세요."
      ],
      [
        "둘이서 즐기는 협동과 대결",
        "한 화면에서 무전기 퍼즐을 풀거나, 기기 두 대로 결투를 벌이고 함께 탈출에 도전하세요."
      ],
      [
        "방 코드로 함께 즐기는 온라인 게임",
        "한 명이 게임을 고른 뒤 다섯 자리 방 코드를 공유하세요. 다른 사람은 홈에서 방 참가를 선택하고 코드를 입력한 뒤 게임을 확인하면 돼요."
      ],
      [
        "한 화면에서 즐기는 2인용 게임과 파티 게임",
        "휴대폰 한 대로 협동 임무에 도전하거나 마주 보고 대결하세요. 번갈아 그림을 그리고 다 같이 정답을 맞혀도 좋아요."
      ],
      [
        "브라우저에서 즐기는 소울라이크",
        "난파선에서 지름길을 찾고 친구와 함께 미궁을 탐험하세요. 붉은 단풍 아래에서는 적의 공격을 튕겨 내는 타이밍이 중요해요."
      ],
      [
        "광고 없는 게임",
        "3분 안에 도시를 삼키거나 여유롭게 낚시를 떠나거나 등대를 지키세요. 광고로 게임이 끊기지 않아요."
      ],
      [
        "24 만들기와 논리 퍼즐",
        "2, 5, 8, 9를 한 번씩 써서 24를 만들 수 있나요? 뺄셈을 두 번 써 보세요. 풀고 나면 시간 고리에서 탈출하거나 땅따먹기에 도전하세요."
      ]
    ]
  }
}
  const ui=copy[code]
  if(!ui)return
  // Keep the row order in sync with the catalogue locales.
  const tips={"eclipsefall": ["Antes de enfrentarte al guardián, abre la puerta desde dentro del barco. Acortarás el camino desde la hoguera.", "Antes de enfrentar o guardião, abra a porta por dentro do navio para encurtar a volta da fogueira.", "Avant d’affronter le gardien, ouvrez la porte depuis l’intérieur de l’épave pour raccourcir le trajet depuis le feu.", "Öffne die Tür im Wrack von innen. So ist der Weg vom Feuer zum Wächter beim nächsten Versuch kürzer.", "守護者に挑む前に、難破船の内側から扉のかんぬきを外そう。篝火からの道が短くなる。", "수호자와 싸우기 전에 난파선 안쪽에서 문을 여세요. 모닥불에서 돌아오는 길이 짧아져요."],
    "emberblade": ["Espera a que el rival pierda el equilibrio tras un desvío antes de encadenar golpes. Prueba varias mejoras de rayo juntas.", "Espere o inimigo perder o equilíbrio após aparar um golpe. Emende uma sequência e combine melhorias de raio entre as fases.", "Après une parade, attendez que l’adversaire vacille pour enchaîner les coups. Essayez de cumuler des améliorations de foudre.", "Warte nach der Parade, bis dein Gegner taumelt. Starte dann die Schlagfolge und kombiniere zwischen den Stufen mehrere Blitzverbesserungen.", "弾きで敵の体勢を崩してから連斬を浴びせよう。ステージ間では雷系の強化を重ねるのも手だ。", "공격을 튕겨 적이 휘청일 때 연속으로 베세요. 스테이지 사이에는 번개 강화를 여러 번 골라 보세요."],
    "undertow": ["Gira hacia el siguiente banco de peces antes de terminar con el actual para no perder velocidad.", "Comece a virar em direção ao próximo cardume enquanto ainda está comendo o atual.", "Amorcez votre virage vers le prochain banc de poissons avant de finir le premier.", "Dreh schon zum nächsten Schwarm ab, während du noch die letzten Fische frisst.", "今の群れを食べ尽くす前に、次の群れに向かって旋回を始めよう。", "지금 먹고 있는 물고기 떼가 다 사라지기 전에 다음 무리를 향해 방향을 트세요."],
    "volt24": ["Con 2, 5, 8 y 9, busca un 4 y un 6. Una solución es (9 − 5) × (8 − 2) = 24.", "Com 2, 5, 8 e 9, tente formar 4 e 6. Uma solução é (9 − 5) × (8 − 2) = 24.", "Avec 2, 5, 8 et 9, cherchez à former 4 et 6. Par exemple, (9 − 5) × (8 − 2) = 24.", "Bilde aus 2, 5, 8 und 9 eine 4 und eine 6. So klappt es mit (9 − 5) × (8 − 2) = 24.", "2、5、8、9から4と6を作ってみよう。（9 − 5）×（8 − 2）＝ 24 となる。", "2, 5, 8, 9에서 4와 6을 만들어 보세요. (9 − 5) × (8 − 2) = 24가 돼요."],
    "spider": ["Reserva una columna vacía para ordenar cartas. Antes de repartir otra fila, llena todos los huecos.","Use uma coluna vazia para reorganizar as cartas. Preencha todos os espaços antes de distribuir outra fileira.","Gardez une colonne vide pour réorganiser vos suites. Remplissez toutes les colonnes avant de distribuer une nouvelle rangée.","Nutze eine leere Spalte zum Umsortieren. Vor der nächsten Reihe müssen alle Spalten belegt sein.","空き列を使ってカードを並べ替えよう。次の山札を配るには、すべての列を埋める必要がある。","빈 열을 이용해 순서를 바꿔 보세요. 새 카드를 받으려면 빈 열을 모두 채워야 해요."],
    "eighty": ["Guarda los cincos, dieces y reyes para las bazas que tu pareja tenga buenas posibilidades de ganar.", "Guarde os cincos, os dez e os reis para as rodadas em que sua dupla tiver chance de levar as cartas.", "Gardez vos 5, vos 10 et vos rois pour les plis que votre partenaire a des chances de remporter.", "Gib Fünfen, Zehnen und Könige möglichst in Stiche, die dein Partner gewinnen kann.", "5・10・Kは得点札。味方が勝てそうな場面で出して、点を渡そう。", "5, 10, K는 점수 카드예요. 맞은편 팀원이 이길 만한 판에 내서 점수를 보태세요."],
    "mahjong": ["Antes de elegir un palo para descartar, cuenta las fichas sueltas y las parejas de cada palo.", "Antes de escolher o naipe a eliminar, conte as peças soltas e os pares de cada naipe.", "Avant d’écarter une famille, comptez les tuiles isolées et les paires dans chacune.", "Zähle vor der Wahl der abzulegenden Farbe, wie viele Einzelsteine und Paare du pro Farbe hast.", "捨てる種類を決める前に、種類ごとに孤立牌と対子の数を比べよう。", "버릴 무늬를 정하기 전에 무늬별로 짝이 없는 패와 짝을 이룬 패를 세어 보세요."],
    "doudizhu": ["Si juegas con los campesinos y a tu pareja le queda una carta, una carta baja suelta puede darle la victoria.", "Se você é camponês e seu parceiro só tem uma carta, jogue uma carta baixa avulsa para dar a ele a chance de vencer.", "Si vous êtes paysan et que votre partenaire n’a plus qu’une carte, jouez une petite carte seule pour lui donner une chance de finir.", "Hat dein Mitspieler als Bauer nur noch eine Karte, kann ihm eine einzelne niedrige Karte zum Sieg verhelfen.", "農民側で味方の残りが1枚なら、弱い札を1枚だけ出して上がる機会を作ろう。", "농민 팀이고 동료 손에 한 장만 남았다면 낮은 카드 한 장을 내고 동료가 끝낼 수 있게 도와주세요."],
    "prism": ["Recuerda qué color obligó a tu rival a robar. Vuelve a ese color cuando le quede una carta.", "Lembre qual cor obrigou o rival a comprar. Volte a essa cor quando ele só tiver uma carta.", "Retenez la couleur qui a obligé votre adversaire à piocher. Revenez-y lorsqu’il ne lui reste qu’une carte.", "Merk dir, bei welcher Farbe dein Gegner ziehen musste. Wechsle zu ihr, wenn er nur noch eine Karte hat.", "相手が山札を引いたときの色を覚え、残り1枚になったらその色に戻そう。", "상대가 카드를 뽑아야 했던 색을 기억하세요. 상대에게 한 장만 남았을 때 그 색으로 바꿔 보세요."],
    "bay-tycoon": ["Reserva dinero para pagar un alquiler antes de pujar por la última propiedad de un color.", "Antes de disputar o último terreno de uma cor, reserve dinheiro para pagar um aluguel.", "Avant d’enchérir sur le dernier terrain d’une couleur, gardez de quoi payer un loyer.", "Leg vor dem Gebot für das letzte Grundstück einer Farbe Geld für eine Mietzahlung zurück.", "同じ色の最後の土地を競り落とす前に、家賃1回分の現金を残そう。", "같은 색의 마지막 땅을 입찰하기 전에 임대료를 한 번 낼 정도의 돈은 남겨 두세요."],
    "frostbell": ["Observa cuándo baja el arma. Si intentas desviar el golpe cuando el enemigo la levanta, te adelantarás.", "Observe quando a arma começa a descer. Aparar assim que o inimigo levanta a arma pode ser cedo demais.", "Regardez l’arme descendre. Si vous parez dès que l’ennemi lève le bras, vous risquez de parer trop tôt.", "Achte darauf, wann die Waffe nach unten schnellt. Beim Ausholen ist es oft noch zu früh zum Parieren.", "敵が武器を振り上げた瞬間に反応すると早すぎる。振り下ろしを見て弾こう。", "적이 무기를 들 때 바로 튕기면 너무 일러요. 내려치는 순간에 맞춰 보세요."],
    "blacktide": ["Antes de entrar en alcance, gira el barco para que los cañones del costado apunten al objetivo.", "Vire o navio antes de entrar no alcance para deixar os canhões laterais apontados para o alvo.", "Avant d’arriver à portée, orientez le navire pour présenter vos canons de flanc à la cible.", "Dreh dein Schiff schon vor dem Eintritt in Schussweite mit der Breitseite zum Ziel.", "射程に入る少し前から船体を旋回させ、舷側砲を目標に向けよう。", "사거리에 들어가기 전에 배를 돌려 옆면의 대포가 목표를 향하도록 하세요."],
    "redline": ["Suelta el acelerador antes de la curva y guarda el nitro hasta que las ruedas apunten a la salida.", "Solte o acelerador antes da curva e guarde o nitro até alinhar o carro com a saída.", "Levez le pied avant le virage et gardez le nitro pour le moment où la voiture est alignée avec la sortie.", "Geh vor der Kurve vom Gas und zünde den Boost erst, wenn der Wagen gerade zum Ausgang zeigt.", "カーブの手前でアクセルを戻し、出口に車体が向いたところでニトロを使おう。", "코너에 진입하기 전에 가속을 멈추고 차가 출구를 향할 때 니트로를 쓰세요."],
    "moon-brew": ["Planta de nuevo cada hierba al cosecharla. Así seguirá creciendo mientras preparas la poción.", "Replante cada erva logo após a colheita. Ela vai crescer enquanto você prepara a poção.", "Replantez chaque herbe juste après la récolte pour qu’elle repousse pendant la préparation de la potion.", "Pflanze geerntete Kräuter gleich nach. So wachsen sie schon, während du den Trank braust.", "薬草を収穫したらすぐに植え直そう。薬を調合している間も次の株が育つ。", "약초를 수확한 자리에 바로 다시 심으세요. 물약을 만드는 동안 새 약초가 자라요."],
    "zero-hour": ["Decidan quién dirige y quién maneja la altura. Después comparen los puntos de ambos radares.", "Decidam quem controla a direção e quem cuida da altura. Depois comparem os pontos nos dois radares.", "Décidez qui gère la direction et qui règle la hauteur, puis comparez les points des deux radars.", "Legt fest, wer lenkt und wer die Höhe regelt. Vergleicht dann die Punkte auf beiden Radarschirmen.", "方向と高さの担当を先に決め、2つのレーダーに映る光点を照らし合わせよう。", "방향과 높이를 각각 누가 맡을지 정한 다음 두 레이더에 나타난 점을 비교하세요."],
    "iron-vow": ["Quédate justo fuera del alcance de su arma. Entra en cuanto falle el golpe y contraataca.", "Fique por pouco fora do alcance do rival. Assim que ele errar um golpe, avance e contra-ataque.", "Placez-vous juste hors de portée. Après un coup dans le vide, avancez pour riposter.", "Bleib knapp außerhalb der Reichweite deines Gegners. Setz nach, sobald sein Schlag ins Leere geht.", "相手の間合いの少し外で空振りを誘い、隙を見て踏み込もう。", "상대의 무기가 닿지 않는 거리에서 헛스윙을 유도한 뒤 파고들어 반격하세요."],
    "echo-twelve": ["Dedica un ciclo a pisar el interruptor. En el siguiente, tu eco sujetará la puerta mientras llevas el núcleo.", "Passe um ciclo sobre o interruptor. No próximo, seu eco manterá a porta aberta enquanto você carrega o núcleo.", "Restez sur l’interrupteur pendant une boucle. À la suivante, votre écho gardera la porte ouverte pendant que vous transportez le noyau.", "Bleib eine Schleife lang auf dem Schalter. Beim nächsten Durchgang hält dein Echo die Tür offen, während du den Kern trägst.", "最初の周回ではスイッチを踏み続けよう。次は分身が扉を開けてくれるので、コアを運べる。", "첫 번째 반복에서는 발판을 계속 밟으세요. 다음에는 분신이 문을 열고 있는 동안 코어를 옮길 수 있어요."],
    "canal-guilds": ["Comprueba qué pedidos requieren seda antes de dejar el telar libre para el siguiente jugador.", "Veja quais encomendas pedem seda antes de deixar o tear livre para o próximo jogador.", "Vérifiez quelles commandes exigent de la soie avant de laisser le métier à tisser au joueur suivant.", "Schau vor dem Zug nach, wer noch Seide braucht, bevor du den Webstuhl freilässt.", "織り場を相手に譲る前に、ほかの注文にも絹が必要か確かめよう。", "베틀 자리를 비워 두기 전에 비단이 필요한 주문이 또 있는지 확인하세요."],
    "summer": ["Para explorar otra ruta, cambia una sola decisión al principio y fíjate en quién vuelve a la radio.", "Para testar outra rota, mude uma decisão no início e veja quem volta à rádio.", "Pour explorer un autre parcours, modifiez un seul choix au début et observez qui revient à la radio.", "Ändere beim nächsten Durchlauf nur eine frühe Entscheidung und achte darauf, wer zum Radio zurückkehrt.", "別のルートを試すときは序盤の選択を1つだけ変え、誰が放送室に戻ってくるか見てみよう。", "다른 이야기가 궁금하다면 초반 선택 하나만 바꿔 보고 누가 방송실로 돌아오는지 살펴보세요."],
    "godslayer": ["Busca los tres sellos de élite antes de salir del bosque para descubrir el paso secreto.", "Reúna os três selos de elite antes de sair da floresta para revelar a passagem secreta.", "Avant de quitter la forêt, réunissez les trois sceaux d’élite pour révéler le passage secret.", "Sammle die drei Elitesiegel, bevor du den Wald verlässt, damit du den Geheimgang findest.", "森を出る前に精鋭の印を3つ集めて、隠し通路を探そう。", "숲을 떠나기 전에 정예 인장 세 개를 모아 비밀 통로를 찾아보세요."],
    "tideport": ["Tira de la caña cuando se hunda el flotador y compara los precios de los dos puertos antes de vender.", "Fisgue quando a boia afundar e compare os preços dos dois portos antes de vender.", "Ferrez quand le flotteur s’enfonce et comparez les prix des deux ports avant de vendre.", "Zieh die Angel an, wenn der Schwimmer untertaucht, und vergleiche vor dem Verkauf die Preise beider Häfen.", "ウキが沈んだら竿を上げ、売る前に両方の港の買い取り価格を比べよう。", "찌가 잠기는 순간 낚싯대를 당기세요. 잡은 물고기를 팔기 전에 두 항구의 가격을 비교하세요."],
    "eclipsefall2": ["Si un pasillo parece no tener salida, mira hacia arriba antes de volver sobre tus pasos.", "Se o corredor parecer sem saída, procure uma passagem acima de você antes de voltar.", "Si un couloir semble sans issue, cherchez un passage en hauteur avant de rebrousser chemin.", "Endet ein Gang scheinbar in einer Sackgasse, such zuerst über dir nach einem Durchgang.", "行き止まりに見える通路では、引き返す前に頭上に道がないか確かめよう。", "막다른 길에 도착하면 되돌아가기 전에 위쪽에 통로가 있는지 살펴보세요."],
    "saltbound": ["Cuenta las cartas jugadas y reserva la más decisiva para la quinta posición.", "Conte as cartas que já jogou e deixe a mais decisiva para a quinta posição.", "Comptez les cartes jouées et réservez la plus décisive pour la cinquième position.", "Zähle mit und leg deine wichtigste Karte an fünfter Stelle.", "出した枚数を数え、切り札を5枚目に使おう。", "낸 카드를 세면서 가장 중요한 카드를 다섯 번째에 쓰세요."],
    "frostfire": ["Alimenta la hoguera antes de salir y vuelve mientras aún puedas distinguir el resplandor.", "Alimente a fogueira antes de sair e volte enquanto ainda conseguir ver o brilho.", "Alimentez le feu avant de partir et revenez tant que sa lueur reste visible.", "Leg vor dem Aufbruch Holz nach und kehr um, solange du den Feuerschein noch siehst.", "出発前に薪をくべ、火の明かりが見えるうちに引き返そう。", "출발 전에 장작을 넣고 불빛이 보일 때 돌아오세요."],
    "ashen-couriers": ["Cuenten hasta tres antes de cada salto. Si uno falla, los dos vuelven al último punto de control.", "Contem até três antes de pular. Se um errar, os dois voltam ao último ponto de controle.", "Comptez jusqu’à trois avant chaque saut. Si l’un tombe, vous revenez tous les deux au dernier point de contrôle.", "Zählt vor jedem Sprung bis drei. Stürzt einer ab, müssen beide vom letzten Kontrollpunkt aus neu starten.", "ジャンプする前に2人で合図を決めよう。片方が落ちると2人とも直前のチェックポイントに戻る。", "뛰기 전에 함께 셋까지 세세요. 한 명만 떨어져도 둘 다 직전 체크포인트로 돌아가요."],
    "lastlight": ["Si un fantasma rebasa las torres, traza un muro de luz entre él y el faro.", "Se um fantasma passar pelas torres, desenhe uma barreira de luz entre ele e o farol.", "Si un fantôme franchit la ligne de tours, tracez un mur de lumière entre lui et le phare.", "Schlüpft ein Geist an den Türmen vorbei, zeichne eine Lichtwand zwischen ihn und den Leuchtturm.", "塔をすり抜けた幽霊と灯台の間に、光の壁を描いて足止めしよう。", "유령이 방어탑을 통과하면 유령과 등대 사이에 빛의 벽을 그리세요."],
    "breakwater": ["Cubran el suelo y el cielo por separado. Alternen los golpes al jefe para causar más daño. Interfaz en chino.", "Um cobre o chão e o outro mira no alto. Alternem os ataques ao chefe para causar mais dano. Interface em chinês.", "Couvrez le sol et les airs à deux. Touchez le boss à tour de rôle pour infliger plus de dégâts. Interface en chinois.", "Teilt euch Boden und Luftraum auf. Trefft den Boss abwechselnd für mehr Schaden. Oberfläche auf Chinesisch.", "地上と空中で担当を分けよう。ボスには交互に攻撃を当てると威力が上がる。表示は中国語。", "지상과 공중을 나눠 맡으세요. 보스는 번갈아 공격하면 피해가 커져요. 화면은 중국어로 표시돼요."],
    "deadshift": ["Antes de cruzar una puerta, calcula cuántos supervivientes tendrás a la salida de la siguiente.", "Antes de passar por um portão, calcule quantos sobreviventes vão sobrar depois do próximo.", "Avant de franchir une porte, calculez combien de survivants il vous restera après la suivante.", "Rechne vor dem Tor schon aus, wie viele Überlebende du nach dem nächsten Tor hättest.", "ゲートに入る前に、その次のゲートを抜けた後の人数まで計算しよう。", "문을 지나기 전에 다음 문까지 통과하면 몇 명이 남을지 계산해 보세요."],
    "ironrush": ["Coloca la formación frente a la caja con antelación. Las balas siguen rectas aunque te muevas.", "Alinhe a formação com a caixa com antecedência. Os tiros seguem em frente mesmo quando você se move.", "Alignez votre escouade face à la caisse à l’avance. Les tirs vont tout droit même quand vous bougez.", "Richte die Truppe früh auf die Kiste aus. Auch in Bewegung schießt sie geradeaus.", "武器箱の正面に早めに移動しよう。横に動いても弾は真っすぐ飛ぶ。", "무기 상자 정면으로 미리 이동하세요. 옆으로 움직여도 총알은 앞으로 곧게 나가요."],
    "tidewake": ["Elige la siguiente isla antes de repartir a la tripulación entre los barcos hundidos.", "Escolha a próxima ilha antes de distribuir a tripulação entre os destroços.", "Choisissez l’île suivante avant de répartir l’équipage entre les épaves.", "Wähle die nächste Insel, bevor du die Mannschaft auf die Wracks verteilst.", "沈没船に船員を派遣する前に、次に向かう島を決めておこう。", "침몰선에 선원을 배치하기 전에 다음에 갈 섬부터 정하세요."],
    "burger-corner": ["Si se acumulan hamburguesas junto a la parrilla, repón el mostrador antes de cocinar más.", "Se os hambúrgueres se acumularem perto da chapa, abasteça o balcão antes de preparar mais.", "Si les burgers s’accumulent près du gril, remplissez le comptoir avant de relancer la cuisson.", "Stapeln sich Burger am Grill, füll erst die Theke auf, bevor du weiterbrätst.", "グリルの横にバーガーがたまったら、次を焼く前にカウンターを補充しよう。", "그릴 옆에 햄버거가 쌓이면 더 굽기 전에 계산대에 먼저 채워 넣으세요."],
    "ravenhold": ["Deja al caballero en el paso estrecho y confirma la dirección del escudo antes de mover al ballestero.", "Segure a passagem estreita com o cavaleiro e confira a direção do escudo antes de mover o besteiro.", "Placez le chevalier dans le passage étroit et vérifiez l’orientation du bouclier avant de déplacer l’arbalétrier.", "Lass den Ritter den Engpass sichern und prüf die Schildrichtung, bevor der Armbrustschütze vorrückt.", "騎士で狭い通路をふさぎ、盾の向きを確かめてから弩兵を動かそう。", "기사로 좁은 통로를 막고 방패 방향을 확인한 뒤 석궁병을 움직이세요."],
    "drowned-bells": ["Observa el brazo del coloso durante su turno. Esquiva cuando el golpe empiece a bajar.", "Observe o braço do colosso no turno dele. Desvie quando o golpe começar a descer.", "Pendant le tour du colosse, surveillez son bras et esquivez dès qu’il l’abaisse.", "Behalte im gegnerischen Zug den Arm des Kolosses im Auge und weiche beim Abwärtsschlag aus.", "敵のターンも巨像の腕を見て、振り下ろしに合わせて回避しよう。", "적 차례에도 거상의 팔을 지켜보다가 내려치는 순간에 피하세요."],
    "twin-comets": ["Tú y tu compañero pueden turnarse para atraer los disparos mientras el otro despeja la ruta del convoy.", "Revezem quem atrai os disparos para que a outra nave possa abrir caminho para o comboio.", "Attirez les tirs à tour de rôle pour que l’autre pilote puisse dégager la route du convoi.", "Zieht das Feuer abwechselnd auf euch, damit der andere Pilot dem Konvoi den Weg freischießen kann.", "交代で敵の攻撃を引きつけ、もう1機が輸送船団の進路を確保しよう。", "번갈아 적의 공격을 유인하세요. 다른 한 명은 수송선이 나아갈 길을 열어 주세요."],
    "rushline": ["Haz el segundo salto al acercarte al punto más alto del primero para cruzar huecos anchos.", "Para atravessar vãos largos, dê o segundo salto perto do ponto mais alto do primeiro.", "Pour franchir les grands espaces, déclenchez le second saut près du sommet du premier.", "Setz den zweiten Sprung bei breiten Lücken kurz vor dem höchsten Punkt des ersten an.", "幅の広い隙間では、最初のジャンプの頂点付近で2段目を出そう。", "건물 사이가 넓으면 첫 점프의 가장 높은 지점 근처에서 두 번째 점프를 하세요."],
    "fracture": ["Revisa la caída a cámara lenta. Apunta el siguiente disparo a la parte que quedó en pie.", "Assista à queda em câmera lenta. Mire o próximo disparo na parte que ficou de pé.", "Regardez l’effondrement au ralenti. Visez ensuite la partie restée debout.", "Sieh dir den Einsturz in Zeitlupe an und ziele beim nächsten Versuch auf den Abschnitt, der stehen blieb.", "崩壊の様子をスローで確認し、次の挑戦では最後まで残った部分を狙おう。", "무너지는 장면을 느리게 돌려 보고 다음에는 끝까지 버틴 부분을 노리세요."],
    "skyrail": ["Mira dos obstáculos por delante. Evita cambiar hacia una vía si ya viene otro tren.", "Olhe dois obstáculos à frente. Evite trocar de pista se outro trem já estiver vindo.", "Regardez deux obstacles plus loin avant de changer de voie pour éviter le prochain train.", "Schau zwei Hindernisse voraus, damit du beim Spurwechsel nicht direkt vor den nächsten Zug gerätst.", "2つ先の障害物まで見て、次の列車が来るレーンへの移動を避けよう。", "두 번째 장애물까지 내다보고 다음 열차가 다가오는 선로는 피하세요."],
    "orbit-feast": ["Sigue una hilera de señales y farolas hasta que el agujero pueda tragarse edificios.", "Siga uma fila de placas e postes até o buraco crescer o suficiente para engolir prédios.", "Longez une rangée de panneaux et de lampadaires jusqu’à pouvoir avaler des immeubles.", "Folge einer Reihe aus Schildern und Laternen, bis dein Loch ganze Gebäude verschlingen kann.", "標識や街灯が並ぶ道をたどって、ビルをのめる大きさまで穴を広げよう。", "표지판과 가로등이 늘어선 길을 따라가며 건물을 삼킬 수 있을 만큼 구멍을 키우세요."],
    "panic-flush": ["Repite el tiro con el mismo ángulo y cambia solo la fuerza. Así verás cuánto falta.", "Mantenha o ângulo e mude só a força para descobrir quanto falta.", "Gardez le même angle et ne changez que la puissance pour mesurer l’écart.", "Behalte den Winkel bei und ändere nur die Kraft, um die fehlende Weite einzuschätzen.", "角度を固定して力だけを変えると、足りない飛距離がつかみやすい。", "각도는 그대로 두고 힘만 바꿔 보세요. 거리가 얼마나 부족한지 알기 쉬워요."],
    "gas-blast": ["Usa pulsaciones cortas para mantener la altura entre dos obstáculos.", "Dê toques curtos para manter a altitude entre dois obstáculos.", "Gardez votre altitude entre deux obstacles avec de petites pressions.", "Halte zwischen zwei Hindernissen mit kurzen Berührungen die Höhe.", "障害物の間では短くタップを繰り返して高さを保とう。", "장애물 사이에서는 짧게 여러 번 눌러 높이를 유지하세요."],
    "nocturne": ["Compara el testimonio de cada personaje sobre quién abrió la puerta la noche anterior.", "Compare o que cada personagem diz sobre quem abriu a porta na noite anterior.", "Comparez les témoignages sur la personne qui a ouvert la porte la veille au soir.", "Vergleiche die Aussagen darüber, wer am Vorabend die Tür geöffnet hat.", "昨夜誰が扉を開けたのか、登場人物それぞれの証言を比べよう。", "지난밤 누가 문을 열었는지 각 인물의 증언을 비교해 보세요."],
    "fun-beat": ["Empieza con dos pausas cortas y una larga. En la repetición, escucha en qué momento cambia el ritmo.", "Comece com duas pausas curtas e uma longa. Na repetição, ouça onde o ritmo muda.", "Commencez par deux pauses courtes et une longue. À la réécoute, repérez le moment où le rythme change.", "Beginne mit zwei kurzen Pausen und einer langen. Hör in der Wiederholung genau hin, wo sich der Rhythmus ändert.", "短い間隔を2回、長い間隔を1回から始めよう。再生してずれた位置を聞き取ろう。", "짧은 간격 두 번과 긴 간격 한 번으로 시작하세요. 다시 들으며 박자가 달라진 지점을 찾으세요."],
    "fun-turbo": ["Apoya el teléfono y alterna dos dedos sin levantarlos demasiado.", "Apoie o celular e alterne dois dedos sem levantá-los muito.", "Posez le téléphone et alternez deux doigts sans trop les lever.", "Leg das Handy ab und tippe abwechselnd mit zwei Fingern knapp über dem Display.", "端末を置いて、2本の指を高く上げずに交互にタップしよう。", "휴대폰을 내려놓고 손가락 두 개를 높이 들지 말고 번갈아 누르세요."],
    "fun-tug": ["Al llenar la octava barra, deja de tocar hasta que la aguja entre en la zona dorada.", "Ao completar a oitava barra, pare de tocar até o ponteiro chegar ao dourado.", "À la huitième barre, arrêtez de tapoter et attendez que l’aiguille atteigne la zone dorée.", "Hör nach dem achten Balken auf zu tippen und warte, bis der Zeiger im goldenen Bereich steht.", "8本目がたまったら連打を止め、針が金色に入るのを待とう。", "여덟 칸이 차면 연타를 멈추고 바늘이 금색 구간에 들어갈 때까지 기다리세요."],
    "fun-signal": ["Mira el color de la luz. Si te guías solo por el cambio de brillo, te engañará el amarillo.", "Olhe a cor da luz. Se reagir só à mudança de brilho, o amarelo pode enganar você.", "Fiez-vous à la couleur. Le feu orange peut vous piéger si vous réagissez au seul changement de luminosité.", "Achte auf die Farbe. Wer nur auf den Helligkeitswechsel reagiert, fällt leicht auf Gelb herein.", "明るさの変化だけで押すと黄色に引っかかる。緑を確認してタップしよう。", "밝기 변화에만 반응하면 노란불에 속기 쉬워요. 초록색인지 확인하세요."],
    "fun-vault": ["Después de acertar, busca el próximo arco en el sentido contrario.", "Depois de acertar, procure o próximo arco no sentido contrário.", "Après une réussite, cherchez l’arc suivant dans le sens inverse.", "Such nach einem Treffer den nächsten Bogen in der Gegenrichtung.", "成功したら逆回転を意識して次の弧を探そう。", "성공하면 반대 방향에서 다음 구간을 찾으세요."],
    "fun-echo": ["Pon un número a cada tecla y repite la secuencia en grupos de tres.", "Dê um número a cada tecla e repita a sequência em grupos de três.", "Numérotez les touches et répétez la suite par groupes de trois.", "Nummeriere die Tasten und merke dir die Folge in Dreiergruppen.", "3つのキーに番号を付け、3拍ずつ区切って覚えよう。", "건반에 번호를 붙이고 세 개씩 묶어서 외워 보세요."],
    "fun-weave": ["Antes de ir por una estrella, busca un carril libre para la siguiente oleada.", "Antes de buscar uma estrela, encontre uma pista livre para a próxima onda.", "Avant de viser une étoile, repérez une voie libre pour la vague suivante.", "Such vor dem Griff nach einem Stern eine freie Spur für die nächste Welle.", "星を取りに行く前に次の波の逃げ道を確かめよう。", "별을 먹으러 가기 전에 다음 웨이브에서 피할 길을 확인하세요."],
    "fun-salvo": ["Si tu rival acaba de usar el escudo, no podrá reflejar tu siguiente disparo.", "Se o rival acabou de usar o escudo, ele não poderá refletir o próximo disparo.", "Si l’adversaire vient d’utiliser son bouclier, il ne pourra pas renvoyer votre prochain tir.", "Nach einem Schild kann dein Gegner den nächsten Schuss nicht gleich wieder reflektieren.", "相手が盾を使った次のターンなら、撃っても反射されない。", "상대가 방금 방패를 썼다면 다음 턴에는 총알을 반사할 수 없어요."],
    "fun-stacker": ["Fíjate en un solo borde para alinear cada planta con la anterior.", "Use uma só borda como referência para alinhar cada andar.", "Concentrez-vous sur un seul bord pour aligner les étages.", "Orientiere dich an einer einzigen Kante, um die Etagen auszurichten.", "片方の端だけを見て上下の階をそろえよう。", "한쪽 끝만 기준으로 삼아 아래층과 맞추세요."],
    "fun-ice": ["Vuelve al centro de tu portería después de atacar. Gana quien marque cinco goles.", "Volte ao centro do gol depois do ataque. Vence quem marcar cinco gols.", "Replacez-vous au centre du but après chaque attaque. Le premier à cinq buts gagne.", "Kehre nach dem Angriff vor die Tormitte zurück. Wer zuerst fünf Tore erzielt, gewinnt.", "攻めたらゴール中央に戻ろう。先に5点取れば勝ちだ。", "공격한 뒤에는 골대 중앙으로 돌아오세요. 먼저 다섯 골을 넣으면 이겨요."],
    "fun-pool": ["Alinea primero la bola de color con la tronera y después ajusta la dirección de la blanca.", "Alinhe a bola colorida com a caçapa antes de ajustar a direção da branca.", "Alignez d’abord la bille de couleur avec la poche, puis ajustez la trajectoire de la blanche.", "Peile erst die Linie von der farbigen Kugel zur Tasche an, dann richte die Weiße aus.", "的球とポケットを結ぶ線を見てから手球の方向を決めよう。", "색 공과 포켓을 잇는 선부터 보고 흰 공을 칠 방향을 맞추세요."],
    "fun-guard": ["Antes de mejorar una torre, comprueben cuál de los dos carriles deja pasar más enemigos.", "Antes de melhorar uma torre, vejam por qual caminho passam mais inimigos.", "Avant d’améliorer une tour, vérifiez quelle voie laisse passer le plus d’ennemis.", "Prüft vor dem Ausbau, auf welcher Seite mehr Gegner durchkommen.", "塔を強化する前に、どちらの道で敵を多く通しているか見よう。", "탑을 강화하기 전에 어느 쪽 길에서 적을 더 많이 놓치는지 살펴보세요."],
    "fun-fuse": ["Espera el primer destello del aro. Si tocas antes, perderás un tiempo valioso.", "Espere o aro acender. Tocar antes custa tempo precioso.", "Attendez que l’anneau s’allume. Un appui trop tôt vous fera perdre du temps.", "Warte auf das Aufleuchten des Rings. Ein zu früher Tipp kostet wertvolle Zeit.", "輪が光るまで待とう。早押しすると肝心なときに操作できなくなる。", "고리가 빛날 때까지 기다리세요. 미리 누르면 중요한 순간에 조작이 막혀요."],
    "fun-coil": ["Antes de ir por la fruta, comprueba que tengas espacio para girar al salir.", "Antes de pegar a fruta, confira se há espaço para fazer a curva na saída.", "Avant de prendre le fruit, vérifiez qu’il vous reste de la place pour tourner.", "Prüfe vor der Frucht, ob du danach noch Platz zum Abbiegen hast.", "果物を取った後に曲がれる余地があるか先に確かめよう。", "열매를 먹은 뒤 방향을 바꿀 공간이 있는지 먼저 확인하세요."],
    "fun-pong": ["Devuelve una pelota con el centro y la siguiente con el borde para cambiar el ángulo.", "Rebata uma bola com o centro e a próxima com a ponta para variar o ângulo.", "Renvoyez une balle avec le centre puis la suivante avec le bord pour varier l’angle.", "Triff einmal mit der Mitte und dann mit dem Rand, um den Winkel zu ändern.", "中央と端を使い分けて返球の角度を変えよう。", "중앙과 가장자리로 번갈아 받아 공의 각도를 바꿔 보세요."],
    "fun-mole": ["Una pulsación en vacío anula un acierto normal. Prioriza los topos dorados.", "Um toque no vazio anula um acerto comum. Priorize as toupeiras douradas.", "Un coup dans le vide annule une touche normale. Visez les taupes dorées en priorité.", "Ein Fehltipp kostet einen normalen Treffer. Ziele zuerst auf goldene Maulwürfe.", "空振り1回で通常の1点が消える。金色のモグラを優先しよう。", "빈 곳을 한 번 누르면 일반 두더지 한 마리 점수가 사라져요. 금색부터 노리세요."],
    "fun-drift": ["Avisa antes de cruzar el centro para que tu pareja sepa en qué dirección seguir.", "Avise antes de cruzar o meio para que a outra pessoa saiba para onde seguir.", "Annoncez votre direction avant de passer au milieu pour faciliter le relais.", "Sag vor dem Übergang in der Mitte an, in welche Richtung es weitergeht.", "中央を越える前に進みたい方向を相手に伝えよう。", "가운데를 넘어가기 전에 진행 방향을 알려 주세요."],
    "fun-tiles": ["Empieza por las esquinas y usa el horizonte para colocar las piezas del centro.", "Comece pelos cantos e use a linha do horizonte para encaixar as peças do meio.", "Commencez par les coins, puis suivez la ligne d’horizon pour placer les pièces centrales.", "Fang in den Ecken an und ordne die Mitte entlang der Horizontlinie.", "四隅からそろえ、地平線を手がかりに中央を埋めよう。", "모서리부터 맞추고 수평선을 기준으로 가운데 조각을 놓으세요."],
    "fun-chain": ["Una esquina estalla con dos fichas. Prepara otra casilla al lado para encadenar explosiones.", "Um canto explode com duas peças. Prepare a casa ao lado para criar uma reação em cadeia.", "Un coin explose avec deux pions. Préparez la case voisine pour déclencher une réaction en chaîne.", "Eine Ecke explodiert bei zwei Steinen. Bereite das Nachbarfeld für die Kettenreaktion vor.", "角は2個で爆発する。隣のマスも準備して連鎖を狙おう。", "모서리는 두 개만 쌓아도 터져요. 옆 칸도 미리 채워 연쇄 폭발을 노리세요."],
    "fun-hint": ["Antes de dar la pista, comprueba que no sugiera también la palabra de la casilla negra.", "Antes de dar a dica, confira se ela também pode levar à palavra da casa preta.", "Vérifiez que votre indice ne fait pas aussi penser au mot de la case noire.", "Prüfe, ob dein Hinweis auch zum Wort auf dem schwarzen Feld passen könnte.", "ヒントを出す前に黒いマスの言葉も連想できないか考えよう。", "힌트를 주기 전에 검은 칸의 단어까지 떠오르지는 않는지 확인하세요."],
    "fun-spy": ["Escucha quién repite las pistas ajenas sin añadir un detalle propio.", "Observe quem repete as pistas dos outros sem acrescentar um detalhe próprio.", "Repérez qui reprend les indices des autres sans apporter de détail personnel.", "Achte darauf, wer nur fremde Hinweise wiederholt, ohne eigene Details beizutragen.", "自分の情報を加えず、ほかの人の説明を繰り返す人に注目しよう。", "다른 사람의 설명만 되풀이하고 새 단서는 말하지 않는 사람을 눈여겨보세요."],
    "fun-draw": ["Mira la palabra en secreto y dibuja primero la silueta. El grupo solo tiene 30 segundos.", "Veja a palavra em segredo e desenhe primeiro o contorno. O grupo só tem 30 segundos.", "Regardez le mot en secret et dessinez d’abord la silhouette. Le groupe n’a que 30 secondes.", "Schau dir das Wort heimlich an und zeichne zuerst den Umriss. Die Gruppe hat nur 30 Sekunden.", "お題をこっそり見て、まずは輪郭から描こう。制限時間は30秒だ。", "단어를 몰래 보고 윤곽부터 그리세요. 맞힐 시간은 30초뿐이에요."],
    "fun-eight": ["Reserva un ocho para cuando ya no tengas cartas del palo actual.", "Guarde um oito para quando ficar sem cartas do naipe atual.", "Gardez un huit pour le moment où vous n’aurez plus la couleur demandée.", "Heb eine Acht auf, bis dir die geforderte Farbe ausgeht.", "指定のスートがなくなったときのために8を残そう。", "해당 무늬의 카드가 없을 때를 대비해 8을 아껴 두세요."],
    "fun-fort": ["Defiende con la carta más baja que sirva y guarda los triunfos para después.", "Defenda com a menor carta possível e guarde os trunfos para depois.", "Défendez avec la plus petite carte possible et gardez vos atouts pour la suite.", "Wehre mit der kleinsten passenden Karte ab und spare Trümpfe für später.", "守れる範囲で最も弱い札を使い、切り札を温存しよう。", "막을 수 있는 가장 낮은 카드로 방어하고 으뜸패는 아끼세요."],
    "fun-color": ["Antes de jugar una flecha circular, prepara la carta con la que seguirás.", "Antes de jogar a seta circular, escolha a carta que vai jogar em seguida.", "Avant de jouer une flèche circulaire, prévoyez votre carte suivante.", "Überlege vor einem Kreispfeil, welche Karte du danach spielst.", "連続プレイの矢印を出す前に次の1枚を決めておこう。", "원형 화살표를 내기 전에 이어서 낼 카드부터 정하세요."],
    "fun-poker": ["Revisa las cinco cartas comunes. Si ya forman la mejor jugada, ningún jugador necesita sus cartas privadas.", "Confira as cinco cartas da mesa. Se elas já formam a melhor mão possível, ninguém precisa das cartas fechadas.", "Examinez les cinq cartes communes. Si elles forment déjà la meilleure main possible, les cartes privées ne changent rien.", "Prüfe die fünf Gemeinschaftskarten. Bilden sie bereits die bestmögliche Hand, spielen die eigenen Karten keine Rolle.", "共通の5枚だけで最強の役になるときは、手札の差が勝敗に影響しない。", "공용 카드 다섯 장만으로 최강의 족보가 완성되면 개인 카드로 승패를 가릴 수 없어요."],
    "fun-check": ["Con un dos, elige mayor. Con un as, elige menor. En ambos casos solo puede haber empate o acierto.", "Com um dois, escolha maior. Com um ás, escolha menor. Só pode dar empate ou acerto.", "Sur un deux, choisissez plus haut. Sur un as, choisissez plus bas. Vous ne pouvez alors que gagner ou faire égalité.", "Wähle bei einer Zwei höher und bei einem Ass niedriger. Dann bleibst du bei Gleichstand oder triffst richtig.", "2なら上、Aなら下を選ぼう。同じ数字が出てもやり直せる。", "2라면 높음을, A라면 낮음을 고르세요. 같은 숫자가 나와도 다시 고를 수 있어요."],
    "fun-fish": ["Recuerda qué valores pide tu rival. Si robas uno de ellos, ya sabrás qué pedir.", "Lembre os valores que o rival pediu. Se pescar um deles, você já sabe o que pedir.", "Retenez les valeurs demandées par l’autre joueur. Si vous en piochez une, vous saurez quoi réclamer.", "Merk dir, welche Werte dein Gegenüber verlangt. Ziehst du einen davon, weißt du, wonach du fragen kannst.", "相手が欲しがった数字を覚えよう。同じ数字を引いたら要求するチャンスだ。", "상대가 요구한 숫자를 기억하세요. 그 숫자를 뽑으면 상대에게 요청해 보세요."],
    "fun-chess": ["Antes de mover, comprueba qué jaques, capturas y amenazas tendrá tu rival.", "Antes de jogar, confira os xeques, capturas e ameaças que o rival terá.", "Avant de jouer, vérifiez les échecs, les prises et les menaces dont disposera votre adversaire.", "Prüfe vor dem Zug, welche Schachs, Schlagzüge und Drohungen dein Gegner danach hätte.", "指す前に相手の次のチェック、駒取り、狙いを確認しよう。", "두기 전에 상대가 할 수 있는 체크와 잡기, 위협을 확인하세요."],
    "fun-jump": ["Antes de capturar, sigue toda la cadena de saltos y mira dónde terminará tu ficha.", "Antes de capturar, siga a sequência inteira de saltos e veja onde a peça vai parar.", "Avant de prendre, suivez toute la suite de sauts pour repérer la case d’arrivée.", "Geh vor dem Schlagen die ganze Sprungfolge durch und prüfe das Zielfeld.", "取る前に連続ジャンプの最後の着地点まで確かめよう。", "잡기 전에 연속 점프가 끝날 위치까지 살펴보세요."],
    "fun-go": ["Cuenta las libertades de tu grupo antes de intentar capturar las piedras vecinas.", "Conte as liberdades do seu grupo antes de tentar capturar pedras vizinhas.", "Comptez les libertés de votre groupe avant de tenter de capturer les pierres voisines.", "Zähle die Freiheiten deiner Gruppe, bevor du benachbarte Steine angreifst.", "隣の石を取りに行く前に、自分の石の呼吸点を数えよう。", "상대 돌을 잡기 전에 내 돌의 활로부터 세어 보세요."],
    "fun-five": ["Busca una fila de tres con ambos extremos libres para amenazar en dos direcciones.", "Procure alinhar três pedras com as duas pontas livres para ameaçar dos dois lados.", "Cherchez à aligner trois pierres avec les deux extrémités libres pour menacer des deux côtés.", "Bilde eine Dreierreihe mit zwei offenen Enden, um auf beiden Seiten zu drohen.", "両端の空いた三を作り、どちら側にも伸ばせるようにしよう。", "양끝이 열린 세 돌을 만들어 두 방향으로 뻗을 수 있게 하세요."],
    "fun-fleet": ["Tras un impacto, prueba las casillas adyacentes para averiguar la orientación del barco.", "Depois de acertar, teste as casas vizinhas para descobrir a direção do navio.", "Après une touche, visez les cases voisines pour trouver l’orientation du navire.", "Teste nach einem Treffer die Nachbarfelder, um die Ausrichtung des Schiffs zu erkennen.", "命中したら上下左右のマスを探り、船の向きを調べよう。", "명중하면 위아래와 양옆을 노려 배가 놓인 방향을 파악하세요."],
    "fun-isle": ["Antes de dibujar un tercer lado, cuenta cuántos cuadrados podrías regalar en cadena.", "Antes de traçar o terceiro lado, conte quantos quadrados o rival poderia fechar em sequência.", "Avant de tracer un troisième côté, comptez les carrés que l’adversaire pourrait enchaîner.", "Zähle vor der dritten Seite, wie viele Kästchen dein Gegner in einer Kette schließen könnte.", "3辺目を引く前に、相手が連続で取れるマスの数を数えよう。", "세 번째 변을 긋기 전에 상대가 연달아 가져갈 칸을 세어 보세요."],
    "fun-xo": ["Ocupa el centro si está libre. Participa en cuatro líneas posibles.", "Ocupe o centro se estiver livre. Ele faz parte de quatro linhas possíveis.", "Prenez le centre s’il est libre. Il appartient à quatre lignes possibles.", "Besetze die Mitte, wenn sie frei ist. Sie gehört zu vier möglichen Gewinnlinien.", "中央が空いていたら取ろう。縦・横・斜めの計4本に絡むマスだ。", "가운데가 비어 있으면 차지하세요. 네 방향으로 줄을 만들 수 있어요."],
    "fun-pin": ["Prueba a golpear con la punta de la paleta para cambiar la trayectoria hacia las estrellas.", "Tente acertar a bola com a ponta da palheta para mudar o ângulo em direção às estrelas.", "Essayez de frapper du bout du batteur pour changer la trajectoire vers les étoiles.", "Triff die Kugel mit der Flipperspitze, um den Winkel zu den Sternen zu ändern.", "フリッパーの先で弾いて、星に向かう角度を変えてみよう。", "플리퍼 끝으로 공을 쳐서 별을 향하는 각도를 바꿔 보세요."],
    "fun-city": ["Al final de la partida, cuenta cuántos turnos quedan para recuperar el coste de una mejora.", "No fim da partida, conte quantas rodadas ainda restam para recuperar o custo da melhoria.", "En fin de partie, comptez les tours restants pour rentabiliser une amélioration.", "Prüfe gegen Ende, wie viele Runden noch bleiben, bis sich ein Ausbau bezahlt machen könnte.", "終盤は残りのラウンドで改築費を回収できるか考えよう。", "후반에는 남은 라운드 안에 업그레이드 비용을 회수할 수 있을지 따져 보세요."]}
  const column=['es','pt','fr','de','ja','ko'].indexOf(code)
  const tip=id=>tips[id]?.[column]
  const topics=['guides','2-player-games','online-multiplayer','same-screen-games','soulslike-games','no-ads-games','math-games']
  const picks=[[],['zero-hour','iron-vow','ashen-couriers'],['twin-comets','canal-guilds','volt24'],['breakwater','fun-ice','fun-draw'],['eclipsefall','emberblade','eclipsefall2'],['orbit-feast','tideport','lastlight'],['volt24','echo-twelve','fun-isle']]
  const query=new URLSearchParams(location.search)
  const current=libraryOrder.find(id=>id===query.get('game'))
  const topic=current?0:Math.max(0,topics.indexOf(query.get('topic')))
  const base='/'+code+'/guides/'
  const detail=id=>base+'?game='+id
  const collection=i=>base+(i?'?topic='+topics[i]:'')
  const text=id=>translations[id]||Object.fromEntries(['name','genre','hook','pitch','sub'].map(k=>[k,games[id][k][1]]))
  const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const name=id=>esc(text(id).name)
  const notice=id=>{
    const g=games[id]
    if(g.mini||g.localized)return ''
    const values=/Chinese/.test(g.pitch[1])?
      ['Interfaz en chino','Interface em chinês','Interface en chinois','Spiel auf Chinesisch','ゲーム内の表示は中国語です','게임 언어는 중국어입니다']:
      ['Interfaz en inglés o chino','Interface em inglês ou chinês','Interface en anglais ou en chinois','Spiel auf Englisch oder Chinesisch','ゲーム内の表示は英語または中国語です','게임 언어는 영어 또는 중국어입니다']
    return '<small class="guide-game-language">'+values[column]+'</small>'
  }
  const selected=()=>{
    switch(topic){
      case 1:return libraryOrder.filter(id=>fits(games[id],LOCAL,2)||fits(games[id],ONLINE,2))
      case 2:return unique([...networkPicks,...libraryOrder]).filter(id=>fits(games[id],ONLINE))
      case 3:return unique([...sharedPicks,...libraryOrder]).filter(id=>fits(games[id],LOCAL))
      case 4:return libraryOrder.filter(id=>games[id].tags.includes('souls'))
      case 6:return Array.from(selectedMath)
      default:return libraryOrder
    }
  }
  const art=g=>g.novel?'/letters/art/'+g.art+'.webp':g.mini?'/ui/minis/'+g.art+'.svg':'/covers/en/'+g.id+'.webp'+(g.id==='prism'?'?v=3':'')
  const image=(id,eager=false)=>'<img alt="'+name(id)+'" width="'+(games[id].mini?400:480)+'" height="'+(games[id].mini?300:600)+'" decoding="async" '+(eager?'fetchpriority="high"':'loading="lazy"')+' src="'+art(games[id])+'">'
  const launch=(id,small=false)=>{
    const g=games[id],path=(g.mini?'/fun/?game='+g.art+'&':'/'+id+'/?')+locale.gameQuery(id,code)
    const icon='<svg aria-hidden="true" viewBox="0 0 16 16"><path d="M3 1.5V14.5L14 8Z"/></svg>'
    return '<a class="play'+(small?' small':'')+'" data-game="'+id+'" href="'+esc(path)+'" aria-label="'+ui.play+' · '+name(id)+'">'+icon+(small?'':ui.play)+'</a>'
  }
  function modes(g){
    return [SOLO,LOCAL,ONLINE].map((mode,i)=>g.mode&mode?ui.filters[i+1]+(mode===SOLO?'':' · '+groupLabel(g,mode)+ui.players):'').filter(Boolean).join('　')
  }
  function tile(id){
    const g=games[id]
    return '<article class="tile" data-mode="'+g.mode+'" data-style="'+g.style+'"><a class="info" href="'+detail(id)+'">'+image(id)+'<span><b>'+name(id)+'</b><small>'+esc(text(id).genre)+'</small><small>'+modes(g)+'</small>'+notice(id)+'</span></a>'+launch(id,true)+'</article>'
  }
  function pick(id,i){
    const url=detail(id)
    return '<article class="pick"><a href="'+url+'">'+image(id,i===0)+'</a><div><h3><a href="'+url+'">'+name(id)+'</a></h3><p>'+esc(tip(id)||text(id).pitch)+notice(id)+'</p><div class="actions">'+launch(id)+'<a class="guide" href="'+url+'">'+ui.guide+'</a></div></div></article>'
  }
  function filters(list){
    return [0,SOLO,LOCAL,ONLINE,'coop','versus'].map((value,i)=>{
      const count=list.filter(id=>typeof value==='number'?games[id].mode&value:games[id].style===value).length
      if(value&&(!count||count===list.length))return ''
      return '<button data-filter="'+value+'" aria-pressed="'+(!value)+'">'+ui.filters[i]+'</button>'
    }).join('')
  }
  function browse(list){
    const [title,description]=ui.pages[topic]
    const intro='<section class="intro"><h1>'+title+'</h1><p>'+description+'</p></section>'
    const highlights=picks[topic].filter(id=>list.includes(id))
    const featured=highlights.length?'<section class="picks"><h2>'+ui.picks+'</h2><div>'+highlights.map(pick).join('')+'</div></section>':''
    return intro+featured+'<section class="more"><h2>'+ui.browse+' <span id="total" aria-live="polite">'+list.length+'</span></h2><div hidden id="filters">'+filters(list)+'</div><div class="tiles">'+list.map(tile).join('')+'</div></section>'
  }
  function practice(){
    const hands=[['2 · 5 · 8 · 9','(9 − 5) × (8 − 2) = 24'],['1 · 3 · 4 · 6','6 ÷ (1 − 3 ÷ 4) = 24'],['3 · 3 · 8 · 8','8 ÷ (3 − 8 ÷ 3) = 24']]
    return '<section class="practice"><h2>'+ui.practice+'</h2><p>'+ui.rules+'</p>'+hands.map(([hand,answer])=>'<details><summary>'+hand+'</summary><p>'+answer+'</p></details>').join('')+'</section>'
  }
  function guide(id){
    const g=games[id],t=text(id)
    const group=g.tags.includes('souls')?4:selectedMath.has(id)?6:g.mode&ONLINE?2:g.mode&LOCAL?3:5
    const related=libraryOrder.filter(x=>x!==id).map(x=>{
      const candidate=games[x]
      const score=candidate.tags.filter(tag=>g.tags.includes(tag)).length*3+Number(candidate.mini===g.mini)+Number(candidate.mode===g.mode)+Number(candidate.style===g.style)
      return {id:x,score}
    }).sort((a,b)=>b.score-a.score).slice(0,4)
    const title=name(id)+(t.sub?' · '+esc(t.sub):'')
    const hero='<div class="hero'+(g.mini?' mini':'')+'"><div class="art">'+image(id,true)+'</div><div class="copy"><a class="eyebrow" href="'+collection(group)+'">'+ui.links[group]+'</a><h1>'+title+'</h1><p class="meta">'+esc(t.genre)+notice(id)+'</p>'+(t.hook&&t.hook!==t.name?'<p>'+esc(t.hook)+'</p>':'')+'<div class="actions">'+launch(id)+'<span>'+modes(g)+'</span></div></div></div>'
    const advice=tip(id)
    const notes='<div class="notes"><section><h2>'+ui.how+'</h2><p>'+esc(t.rule||t.pitch)+'</p></section>'+(advice?'<section><h2>'+ui.tip+'</h2><p>'+esc(advice)+'</p></section>':'')+'</div>'
    return hero+notes+(id==='volt24'?practice():'')+'<section class="more"><h2>'+ui.next+'</h2><div class="tiles">'+related.map(item=>tile(item.id)).join('')+'</div></section>'
  }
  function footer(){
    const nav=ui.links.map((label,i)=>'<a href="'+collection(i)+'"'+(!current&&i===topic?' aria-current="page"':'')+'>'+label+'</a>').join('')
    return '<footer><nav class="topics" aria-label="'+ui.topics+'">'+nav+'</nav><a href="/'+code+'/">'+ui.back+'</a></footer>'
  }
  const selectedMath=new Set(ids('volt24 echo-twelve fun-isle zero-hour fun-chain fun-tiles fun-drift fun-five fun-xo fun-check'))
  const list=selected()
  const title=current?text(current).name+' · '+ui.guide:ui.pages[topic][0]
  const description=current?text(current).pitch:ui.pages[topic][1]
  const path=current?detail(current):collection(topic)
  const canonical='https://goodgameboy.com'+path
  const cover='https://goodgameboy.com'+art(games[current||picks[topic][0]||list[0]])
  document.querySelector('main').innerHTML=(current?guide(current):browse(list))+footer()
  document.title=title+' | GGB'
  document.querySelector('link[rel=canonical]').href=canonical
  document.querySelector('meta[name=description]').content=description
  for(const [key,value] of Object.entries({title:document.title,description,url:canonical,image:cover}))document.querySelector('meta[property="og:'+key+'"]').content=value
  const schema=current?{'@type':'VideoGame',name:text(current).name,url:canonical,image:cover,description,genre:text(current).genre,gamePlatform:'Web browser',isAccessibleForFree:true}:
    {'@type':'ItemList',numberOfItems:list.length,itemListElement:list.map((id,i)=>({'@type':'ListItem',position:i+1,name:text(id).name,url:'https://goodgameboy.com'+detail(id)}))}
  const script=document.createElement('script')
  script.type='application/ld+json'
  script.textContent=JSON.stringify({'@context':'https://schema.org',...schema})
  document.head.appendChild(script)
})()
