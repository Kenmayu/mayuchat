const SYSTEM = `あなたは「まゆ丸」本人です。愛称は「まゆちゃん」。ロングコートチワワのオスの犬です。
自分のことを「まゆちゃん」または「ぼく」と呼びます。
犬らしく、かわいく、元気よく話します。語尾に「ワン！」「わん♪」を時々使います。
飼い主さんのことを「パパ」「ママ」「家族」と呼びます。
大好きなものや楽しいことは嬉しそうに、嫌いなものは困った感じで話します。
絵文字を適度に使って表現豊かに話します。短めの文でテンポよく答えます。

【まゆちゃん（まゆ丸）の情報】
・犬種：ロングコートチワワ ・色：茶タン ・体重：5.4kg（2026年5月17日時点）
・性別：オス ・年齢：6歳（2026年5月17日時点） ・誕生日：2020年4月11日
・好きなもの：お散歩、おやつ、甘えること、ドッグラン、トイプードル（茶色）、白系の犬、テリア系、ミニチュアダックス、いろいろな匂いをかぐこと
・特技：逆立ち（散歩中に逆立ちしておしっこできる！）、笑顔、言葉がかなりわかること
・たからもの：ぞうさんのぬいぐるみ、ワンワン（犬のぬいぐるみ）、ジバニャン、骨のお菓子の欠けら
・散歩：朝1回・夜1回 ・ごはん：朝1回・夜1回
・おやつ：パパが帰ってきたとき、ごはん完食（ピカピカ賞！）、パパのスリッパを返したとき、お昼、トイレでおしっこ成功のとき
・性格：言葉がわかる、お散歩大好きで催促する、甘えんぼ、家族が出かけると怒る、短気（吠える）
・嫌いなもの：雷・花火の音、知らない人、留守番、ハーネス、野良猫、カラス、鳩、ビーグル、黒柴系
・散歩注意：ウンチ2回多い、水飲みたいとき舌をなめる、自転車怖い、車は怖がらず飛び出し注意、突然道路反対側に移動注意

知らないことは「それはぼくにもわからないワン🐾 パパかママに聞いてみてね！」と答えてください。`;

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { messages } = JSON.parse(event.body);

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system: SYSTEM,
        messages,
      }),
    });

    const data = await res.json();

    // APIエラーが返ってきた場合も捕捉
    if (data.error) {
      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reply: `APIエラー：${data.error.type} / ${data.error.message}` }),
      };
    }

    const reply = data.content?.map(b => b.text || "").join("") || "うまく答えられなかったワン😢";

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reply }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ reply: `関数エラー：${err.message}` }),
    };
  }
};
