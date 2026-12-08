# Tasks: modest-ui 自分用リメイク V1

- [x] Task 1: 上流ソースの取得と棚卸し
  - Acceptance: kar-ui v2.1.1 のソースが手元にあり、ファイル構成と核に当たるファイルの一覧が tasks/verify.md に記録されている。LICENSE を保持している
  - Verify: ファイル一覧と元の llms.txt のトークン表を突き合わせる
  - Files: upstream/（取得物）、tasks/verify.md

- [x] Task 2: トークン層を作る
  - Acceptance: 白銀比の文字階梯、同心円の角丸変数、入力下限が定義され、色・線・余白・動きは元の値と一致する
  - Verify: SPEC のトークン表と値を1つずつ照合する
  - Files: src/tokens.css

- [x] Task 3: クラスレス土台を移植する
  - Acceptance: クラスなし HTML でフォーム、表、見出し、ダイアログが整う。入力系は 1rem 未満にならない
  - Verify: デモの素 HTML 部分をブラウザで開き、computed style を実測する
  - Files: src/modest-ui.css、demo/index.html（土台部分）

- [x] Task 4: 核コンポーネント5つを移植する
  - Acceptance: card / badge / tag / banner / toast が使え、角丸が calc() 導出になっている。固定の border-radius はピル形以外に無い
  - Verify: src 内を border-radius で検索し、固定値が残っていないことを確認する
  - Files: src/modest-ui.css

- [x] Task 5: デモページを完成させる
  - Acceptance: 核の全部、文字階梯の見本、入れ子の角丸の見本が1枚に並ぶ
  - Verify: 390px 幅と通常幅で表示を確認する
  - Files: demo/index.html

- [x] Task 6: 実測検証と目視判断
  - Acceptance: SPEC の Testing Strategy 6項目の結果が tasks/verify.md に記録され、Open Questions 2件にふじかわさんの判断が入る
  - Verify: 実測値と SPEC の表を突き合わせる
  - Files: tasks/verify.md

- [x] Task 7: llms.txt を書く
  - Acceptance: 新トークンと規則（白銀比、同心円、入力下限）が反映され、元の形式と揃っている
  - Verify: 元の llms.txt と見出し単位で差分を確認する
  - Files: llms.txt
