# Technical Specification · Real-time 3D Experiment

[公開サイト](https://aya-nyanko.github.io/azurea-resort-3d/) · [GitHubリポジトリ](https://github.com/Aya-nyanko/azurea-resort-3d)

## Architecture · システム構成

静的なHTML、CSS、JavaScriptに、Three.js 0.180.0、WebGL 2、GLSL、GSAP / ScrollTrigger 3.13.0を組み合わせています。連続した座標空間と、スクロールとは独立した環境の動きを検証するため、カメラ、メッシュ、材質をブラウザで描画します。

|公開ルートからのパス|役割|
|---|---|
|[`index.html`](../index.html) / [`css/style.css`](../css/style.css)|Canvas、章操作、静止画、レスポンシブUI|
|[`js/main.js`](../js/main.js)|描画ループ、カメラ、制御、反射、解像度管理|
|[`js/studio.js`](../js/studio.js) / `js/maps.js`|共通モデル処理、材質シェーダー、内包WebPのデコード|
|[`js/suite.js`](../js/suite.js) / [`js/garden.js`](../js/garden.js)|客室とテラス、葉と樹皮、環境時計に同期する葉の変形|
|[`js/lagoon.js`](../js/lagoon.js) / [`js/shore.js`](../js/shore.js)|空、海とプール、砂浜、ホテル、遠景都市|
|`img/` / `js/vendor/`|ロゴ・静止画、エンジンとライセンス|

## Camera & Rendering · カメラと環境

- ScrollTriggerで取得した目標進捗へ臨界減衰（係数5.4）で追従。逆入力では同じ経路を戻る。PCの仮想水平移動は約447m、プール端から海上約423m。高さは1.54mから15.54mに変化。約1.93秒は480 CSS pxの単発ホイール入力への最初の応答から目標で静止するまで。入力が異なれば整定時間も変わる。
- 海の波とプールの集光、海岸の泡、速度の異なる2層の雲、葉とカーテンの揺れは進捗から独立した時計を使う。停止ボタンで環境の時計を止めてもカメラを操作できる。
- 標準PBR材質とGLSLを併用。ガラスと金属の反射を近似し、床・プールと海の反射は低解像度で更新。砂浜には濡れの帯と手続き生成の接地影を加えた。形状の共有、インスタンス、結合、距離別の描画制御、画素数約268万・DPR1.65の上限を適用。初期幅に応じて影1024または2048px。
- 優先表示する静止画は344,306 B。CC0の5マップをWebP化して `maps.js` に内包。元2,812,786 B、WebP実体673,550 B、Base64を含むJSは898,329 B。外部リクエストなしで起動し、マップ単位の遅延取得は行わない。配信用サイト15ファイルは1,967,105 B（約1.97 MB。資料は別）。

## Verification · 計測と確認範囲

2026年12月14日、Apple M5搭載Mac、Chrome 158.0.8127.108 headless、ANGLE Metal。約5.4秒の等速スクロール入力中の `requestAnimationFrame` 間隔を集計。各条件1走。終了時のカメラ進捗は約93.3%で、終点静止時は別計測。PCのPHASE 01既報値59.26fpsと同条件の再計測59.45fpsは別の試行です。

|表示条件|描画バッファ|PHASE 01再計測|PHASE 02|02のp95 / 最大|
|---|---|---:|---:|---:|
|1440×900、DPR 1|1440×900|59.45fps|60.00fps|16.8 / 16.8ms|
|390×844、DPR 3模擬|643×1392|59.63fps|60.00fps|16.7 / 16.8ms|
|2560×1440、DPR 1（QHD）|2182×1227|59.63fps|60.00fps|16.8 / 16.8ms|

- 3条件で25ms超のフレームは0件。最終機能試験と性能計測でコンソールエラー0件。320、375、390、430、751、768、844、1024、1280（高さ620・800）、1366、1440、1920、2560pxの計14条件で主要UIを確認。
- 順逆のホイール、キーボード、章ボタン、タッチ模擬、リサイズ、環境停止、カメラ固定中の環境変化、WebGL 2非対応時の静止画、ファイルでの直接表示を確認。
- 章ボタンのアクセシブル名と現在位置、キーボード用の操作手段、`prefers-reduced-motion` に応じた即時追従と環境停止を実装。WCAG全体への適合は未評価。
- Safari、スマートフォン実機、低性能GPU、GPUメモリの実使用容量は未検証。QHDは表示領域の設定。室内の光は近似、近接した布・葉・外装にはCG特有の均一さが残る。

## Assets & Rights · 素材と利用条件

|素材・ライブラリ|条件|
|---|---|
|Three.js|同梱の [MIT表示](../js/vendor/three.LICENSE.txt) を維持|
|GSAP / ScrollTrigger|公式 [Standard License](https://gsap.com/standard-license) に従い、両ファイルの著作権表示を維持|
|Poly Haven|[Marble 01](https://polyhaven.com/a/marble_01) の色・粗さ、[Fabric Pattern 07](https://polyhaven.com/a/fabric_pattern_07) の法線、[Sand 03](https://polyhaven.com/a/sand_03) の色・法線。[CC0](https://polyhaven.com/license) で商用利用・再配布可、クレジット表示不要|
|ロゴ・フォールバック|制作素材。静止画はChatGPT生成マスターの派生WebP。生成元を明記し、配信用WebPを使用。[OpenAI利用規約](https://openai.com/policies/row-terms-of-use/)|

建物・家具・植物はコードで構築。プロジェクト全体の再利用ライセンスは未設定です。

## Run Locally · 起動方法

ルートで `python3 -m http.server 4178 --bind 127.0.0.1` を実行し [ローカルプレビュー](http://127.0.0.1:4178/) を開く。ビルド不要。GitHub Pagesのサブディレクトリでも同じ相対配置を使う。試作段階の `noindex` は現在の設定。
