const SpiderText = (() => {
  'use strict'
  const locale = GGBLocale.get()
  const column = ['zh','en','es','pt','fr','de','ja','ko'].indexOf(locale)
  const messages = {
    title:['蜘蛛纸牌','Spider Solitaire','Solitario Spider','Paciência Spider','Spider Solitaire','Spider Solitär','スパイダーソリティア','스파이더 카드놀이'],
    home:['返回大厅','Back to GGB','Volver a GGB','Voltar ao GGB','Retour à GGB','Zurück zu GGB','ロビーに戻る','로비로 돌아가기'],
    score:['得分','Score','Puntos','Pontos','Score','Punkte','スコア','점수'],
    moves:['步数','Moves','Jugadas','Jogadas','Coups','Züge','手数','이동'],
    time:['用时','Time','Tiempo','Tempo','Temps','Zeit','時間','시간'],
    undo:['撤销','Undo','Deshacer','Desfazer','Annuler','Zurück','元に戻す','실행 취소'],
    redo:['重做','Redo','Rehacer','Refazer','Rétablir','Wiederholen','やり直す','다시 실행'],
    hint:['提示','Hint','Pista','Dica','Indice','Tipp','ヒント','힌트'],
    new:['新游戏','New game','Nueva partida','Novo jogo','Nouvelle partie','Neues Spiel','新しいゲーム','새 게임'],
    restart:['重玩本局','Replay this deal','Repetir reparto','Repetir distribuição','Rejouer la donne','Gleiche Karten','同じ配りで再開','같은 패로 다시 시작'],
    reset:['当前进度会被替换。','This will replace your current game.','Se perderá la partida actual.','O jogo atual será substituído.','La partie actuelle sera remplacée.','Die aktuelle Partie wird ersetzt.','現在の進行状況は失われます。','현재 진행 상황이 사라집니다.'],
    shuffle:['洗牌开局','Shuffle & play','Barajar y jugar','Embaralhar e jogar','Mélanger et jouer','Mischen und spielen','シャッフルして開始','섞고 시작'],
    deal:['发牌','Deal','Repartir','Distribuir','Distribuer','Geben','配る','배분'],
    one:['单花色','1 suit','1 palo','1 naipe','1 couleur','1 Farbe','1 種類','1무늬'],
    two:['双花色','2 suits','2 palos','2 naipes','2 couleurs','2 Farben','2 種類','2무늬'],
    four:['四花色','4 suits','4 palos','4 naipes','4 couleurs','4 Farben','4 種類','4무늬'],
    help:['玩法说明','How to play','Cómo jugar','Como jogar','Comment jouer','Spielregeln','遊び方','게임 방법'],
    audio:['音效','Sound effects','Efectos de sonido','Efeitos sonoros','Effets sonores','Soundeffekte','効果音','효과음'],
    close:['关闭','Close','Cerrar','Fechar','Fermer','Schließen','閉じる','닫기'],
    sets:['已收齐','Completed runs','Series completas','Sequências completas','Suites complètes','Vollständige Reihen','完成した組','완성한 묶음'],
    clear:['收齐一组，得 100 分','Run complete · +100','Serie completa · +100','Sequência completa · +100','Suite complète · +100','Reihe vollständig · +100','1 組完成 · +100','한 묶음 완성 · +100'],
    won:['八组收齐，通关！','All eight runs complete!','¡Ocho series completas!','Oito sequências completas!','Huit suites complètes !','Alle acht Reihen geschafft!','8 組完成！','8묶음 완성!'],
    empty:['空列','Empty column','Columna vacía','Coluna vazia','Colonne vide','Leere Spalte','空き列','빈 열'],
    column:['第 {n} 列','Column {n}','Columna {n}','Coluna {n}','Colonne {n}','Spalte {n}','{n} 列目','{n}열'],
    fill:['先填满空列，再发下一排','Fill every empty column before dealing','Llena las columnas vacías antes de repartir','Preencha as colunas vazias antes de distribuir','Remplissez les colonnes vides avant de distribuer','Belege vor dem Geben alle leeren Spalten','空き列を埋めてから配ってください','빈 열을 채운 후에 카드를 받으세요'],
    blocked:['只能一起移动同花色的连续降序牌','Move only descending runs of one suit','Solo puedes mover series descendentes del mismo palo','Mova sequências decrescentes de um só naipe','Déplacez une suite décroissante de même couleur','Nur absteigende Folgen derselben Farbe sind beweglich','同じマークの降順の組だけを移動できます','같은 무늬로 연속해서 내려가는 묶음만 옮길 수 있어요'],
    invalid:['接到大一点的牌上，或移到空列','Use a card one rank higher or an empty column','Busca una carta un valor mayor o una columna vacía','Use uma carta um valor acima ou uma coluna vazia','Visez une carte de valeur juste supérieure ou une colonne vide','Wähle die nächsthöhere Karte oder eine leere Spalte','1 つ上の数字か空き列に置いてください','한 단계 높은 카드나 빈 열로 옮기세요'],
    stuck:['没有可走的牌了，可以撤销或重玩','No moves left. Undo or replay this deal.','No hay jugadas. Deshaz o vuelve a jugar.','Sem jogadas. Desfaça ou jogue de novo.','Plus de coup possible. Annulez ou rejouez.','Keine Züge mehr. Gehe zurück oder starte neu.','手がありません。元に戻すか、もう一度遊びましょう。','더 이상 옮길 수 없어요. 실행을 취소하거나 다시 시작하세요.'],
    next:['点击右下角牌堆发一排','Tap the stock to deal a row','Toca el mazo para repartir una fila','Toque no monte para distribuir uma fileira','Touchez la pioche pour distribuer une rangée','Tippe auf den Stapel für eine neue Reihe','右下の山札をタップして配ります','오른쪽 아래 더미를 눌러 한 줄을 받으세요'],
    noSave:['浏览器未能保存本局','Unable to save in this browser','Este navegador no pudo guardar la partida','Não foi possível salvar neste navegador','Sauvegarde impossible dans ce navigateur','Speichern in diesem Browser fehlgeschlagen','このブラウザでは保存できません','이 브라우저에서 저장할 수 없어요'],
    rules:[
      ['把同一花色的牌从 K 到 A 按顺序排好，整组会自动收走。收齐 8 组就赢。','拖牌，或先点牌再点目标列。小牌接在比它大一点的牌下，花色不限。只有同花色连续降序的牌才能整串移动。','空列可以放任意单牌或可移动的牌串。填满十列后，点右下角牌堆给每列各发一张，共能发 5 排。','开局 500 分，每走一步或发一排扣 1 分，收齐一组加 100 分。撤销可还原分数。'],
      ['Build a run from K down to A in one suit. It clears automatically. Complete eight runs to win.','Drag, or tap a card and then a column. A 7 fits on any 8. Only consecutive cards of the same suit in descending order move together.','An empty column can hold any card or movable run. Fill all ten columns before dealing a row from the stock. You have five rows.','Start at 500 points. Each move or deal costs 1 point. Each run earns 100. Undo restores the score.'],
      ['Ordena del rey al as las cartas del mismo palo. Cada serie se retira sola. Completa ocho para ganar.','Arrastra o toca la carta y luego la columna. Un 7 va sobre cualquier 8. Solo se mueven juntas las series descendentes consecutivas del mismo palo.','En un hueco cabe cualquier carta o serie válida. Llena las diez columnas antes de tocar el mazo para repartir una fila. Hay cinco filas.','Empiezas con 500 puntos. Pierdes 1 por movimiento o reparto y ganas 100 por serie. Deshacer restaura la puntuación.'],
      ['Ordene as cartas do mesmo naipe do rei ao ás. A sequência sai da mesa automaticamente. Complete oito para vencer.','Arraste ou toque na carta e depois na coluna. Um 7 cabe em qualquer 8. Só sequências consecutivas do mesmo naipe em ordem decrescente se movem juntas.','Uma coluna vazia aceita qualquer carta ou sequência válida. Preencha as dez colunas antes de tocar no monte. São cinco distribuições.','Você começa com 500 pontos. Mover ou distribuir custa 1 ponto. Cada sequência vale 100. Desfazer restaura a pontuação.'],
      ['Alignez les cartes de la même famille du roi à l’as. La suite disparaît toute seule. Complétez huit suites pour gagner.','Faites glisser la carte ou touchez-la puis touchez une colonne. Un 7 va sur tout 8. Seules les suites consécutives décroissantes de même famille se déplacent ensemble.','Une colonne vide accepte toute carte ou suite valide. Remplissez les dix colonnes avant de distribuer une rangée. La pioche en contient cinq.','Vous commencez à 500 points. Un coup ou une distribution coûte 1 point. Chaque suite rapporte 100 points. Annuler rétablit le score.'],
      ['Bilde eine Folge vom König bis zum Ass in derselben Farbe. Sie wird automatisch abgeräumt. Mit acht Folgen gewinnst du.','Ziehe eine Karte oder tippe erst die Karte und dann die Spalte an. Eine 7 passt auf jede 8. Nur lückenlose, absteigende Folgen derselben Farbe kannst du gemeinsam bewegen.','In eine leere Spalte passt jede Karte oder bewegliche Folge. Belege alle zehn Spalten, bevor du eine der fünf Reihen vom Stapel gibst.','Du startest mit 500 Punkten. Jeder Zug oder jede neue Reihe kostet 1 Punkt. Jede Folge bringt 100. Zurück stellt den Punktestand wieder her.'],
      ['同じマークで K から A まで順に並べると自動で取り除かれます。8 組完成させると勝利です。','ドラッグするか、カードと移動先を順にタップします。7 はどの 8 にも置けます。同じマークで降順に連続しているカードはまとめて動かせます。','空き列にはどのカードも移動できる組も置けます。10 列すべてを埋めると、右下の山札から 1 枚ずつ配れます。全部で 5 回です。','開始時は 500 点。移動と配布は 1 回ごとに 1 点減り、1 組完成で 100 点加算。「元に戻す」で点数も戻ります。'],
      ['같은 무늬의 카드를 K부터 A까지 내림차순으로 이으면 자동으로 사라져요. 8묶음을 완성하면 승리합니다.','카드를 끌거나 카드와 도착할 열을 차례로 누르세요. 7은 무늬와 관계없이 8 위에 놓을 수 있어요. 같은 무늬로 한 단계씩 내려가는 카드만 함께 옮길 수 있어요.','빈 열에는 아무 카드나 옮길 수 있는 묶음을 놓을 수 있어요. 열 10개를 모두 채우면 오른쪽 아래 더미에서 한 줄씩 총 다섯 번 받을 수 있어요.','500점으로 시작합니다. 이동하거나 한 줄을 받을 때마다 1점이 줄고 한 묶음마다 100점을 얻어요. 실행 취소로 점수도 돌아갑니다.']
    ]
  }
  const t = key => messages[key][column]
  document.documentElement.lang = GGBLocale.tag(locale)
  document.title = t('title')+' · GGB'
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.dataset.t) })
  return {t, locale}
})()
