ダウンロードカウンター

【フォルダ構成】
download-counter/
├── server.js
├── package.json
├── .gitignore
└── public/
    └── index.html

【GitHubへアップロードするもの】
server.js、package.json、.gitignore、public/index.html をアップロードします。
package-lock.json は必須ではありません。ローカルで npm install を実行すると作成されます。

【ローカルで動かす場合】
1. このフォルダでターミナルを開く
2. npm install
3. PostgreSQLの接続先を DATABASE_URL 環境変数に設定
4. npm start

【Renderで公開する場合】
Build Command: npm install
Start Command: npm start
Environment Variables:
  DATABASE_URL = SupabaseのPostgreSQL接続URL
  NODE_ENV = production

Supabase側の接続URLは、Renderから接続できるSession PoolerのURLを使ってください。
データベースのパスワードや接続URLはGitHubにアップロードしないでください。

【カウントの注意】
この仕組みはCookieに保存したブラウザIDで重複登録を防ぎます。
同じブラウザでCookieが残っている間は再訪問しても増えません。
Cookie削除、別ブラウザ、別端末では別の訪問者として数えられます。
厳密な実人数を判定する仕組みではありません。
