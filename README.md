# AZURÉA — Real-time 3D Experiment

**Research & Development / Experimental Prototype / Work in Progress**

AZURÉAは、ドバイの海辺に架空の高級リゾートを構想したAya Web Creatorの自主制作です。実在ホテルの公式サイトや受注商用案件には該当しません。

## Concept · コンセプト

“Beyond the Horizon.” を軸に、明るい客室からテラスとインフィニティプールを抜け、海岸沿いへ飛び立ちます。窓枠、家具、プールの縁、遠い都市が違う速さで視界を流れることで、一つの空間を移動する感覚をつくります。

## Experience · 実装概要

- Three.js / WebGL 2 / GLSLで空間をリアルタイム描画。GSAP / ScrollTriggerでスクロール進捗を取得し、減衰を適用した仮想カメラを制御。
- PCの水平移動は約447m、うち海上は約423m。章ボタン、順逆スクロール、環境アニメーションの停止、WebGL 2非対応時の静止画を実装。
- ChatGPTで生成した既存のマスター画像を構図、光、素材感の基準に使用。初期表示とフォールバックにはそのWebP版を使い、3Dの家具や建築はコードで構築しています。

## Status · 制作状況

PHASE 01で経路と操作を検証し、PHASE 02で客室、海岸、植栽、光、反射を改良しました。写真水準の布・植栽・建築表現は開発途上です。公開サイトはGitHub Pagesで閲覧できます。

- [公開サイト](https://aya-nyanko.github.io/azurea-resort-3d/) · [GitHubリポジトリ](https://github.com/Aya-nyanko/azurea-resort-3d)
- 関連作品 [AZURÉA — Cinematic Experience](https://aya-nyanko.github.io/azurea-resort-cinematic/) · [GitHubリポジトリ](https://github.com/Aya-nyanko/azurea-resort-cinematic)

[TECHNICAL · 技術仕様](docs/TECHNICAL.md) · [DEVELOPMENT · 制作記録](docs/DEVELOPMENT.md)

**制作　Aya Web Creator**

## Usage · 利用条件

本リポジトリの公開は、AI生成画像・映像由来の画像、AZURÉAのオリジナルデザイン、独自コードについて、無条件の二次利用・改変・再配布を許諾するものではありません。法令上の権利、GitHubの利用規約に基づく閲覧・フォーク、第三者ライセンスで明示的に認められる利用は、それぞれの条件に従います。同梱の第三者素材・ライブラリには個別のライセンスが優先します。適用条件は技術仕様を参照してください。

[GitHub利用規約](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service#d-user-generated-content)
