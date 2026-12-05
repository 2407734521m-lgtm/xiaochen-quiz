/**
 * 情侣问答 -- 文案配置
 * =============================================
 *
 * 所有用户可见文案都在这里改。
 * 名字支持 URL 参数覆盖：?to=对方名字&from=我的名字
 * 不带参数时默认 to=你、from=小陈（见文件末尾 getNames）。
 */
export const config = {
  // ─── 名字 ──────────────────────────────────────────────────────────
  /** 答题的人（对方）的默认称呼，可被 ?to= 覆盖 */
  recipientName: '你',

  /** 出题的人（我）的默认称呼，可被 ?from= 覆盖 */
  senderName: '小陈',

  // ─── 页面标题 ─────────────────────────────────────────────────────
  pageTitle: '小陈想问',

  // ─── 开始页 ───────────────────────────────────────────────────────
  intro: {
    greeting: '有几道题想问你',
    message: '一共 18 道题，都是我想认真问你的。答完会发送给我，只有我能看到。',
    instruction: '不用紧张，想到什么答什么就好，每道题都答真心话哦。',
    startButton: '开始答题',
    timeEstimate: '预计 3–5 分钟',
  },

  // ─── 契合度页 ─────────────────────────────────────────────────────
  scoreReveal: {
    title: '我们的契合度',
    message: '这是你给我的喜欢值。18 道题的答案，我都认真收好了，现在写一封回信给你。',
    continueButton: '看回信',
  },

  // ─── 回信页 ───────────────────────────────────────────────────────
  loveLetter: {
    heading: '写给你的回信',
    closing: '就写到这里，剩下的见面慢慢说。愿我们一直这样好好的。',
    signaturePrefix: '——',
    continueButton: '还有一件事',
  },

  // ─── 最后一问 ─────────────────────────────────────────────────────
  valentine: {
    question: '以后也要一直在一起，好吗？',
    subtitle: '你知道的，只有一个正确答案……',
    yesButton: '好！',
    noButton: '不要',
    hintText: '（不信你点点看「不要」）',
    noClickMessages: [
      '哎呀，点错啦',
      '这个按钮今天罢工了',
      '再想想嘛',
      '它跑了，我可没跑',
      '答案只有一个哦',
      '别追它了，选我吧',
    ],
  },

  // ─── 表情题反馈（当前题库未使用，保留中文文案） ───────────────────
  emojiReactionFeedback: [
    '选得好，你的心情我都收到啦',
    '这个答案让我忍不住笑',
    '好喜欢这个能量',
    '这道答得真好',
  ],

  // ─── 页脚 ─────────────────────────────────────────────────────────
  footer: {
    text: '{sender} 为你而做',
  },

  // ─── 小游戏（点「好」之后可玩） ───────────────────────────────────
  game: {
    playButton: '玩个小游戏',
    levelNames: ['爱的花园', '心心天空', '丘比特城堡', '丘比特试炼'],
    gameOver: '游戏结束',
    tryAgain: '再来一次',
    backToQuiz: '回到刚才',
    victory: '你赢啦！',
    victoryMessage: '丘比特都为我们鼓掌',
    megaVictoryMessage: '太厉害了，丘比特都服气',
    bossName: '捣蛋鬼',
    megaBossName: '大捣蛋鬼',
    scoreLabel: '得分',
    levelLabel: '关卡',
    newHighScore: '新纪录！',
    finalBoss: '最后一关',
    megaBoss: '终极挑战',
    bonusLevel: '奖励关',
  },
};

/**
 * 解析显示用的名字：URL 参数 ?to= / ?from= 优先，缺省用 config 默认值。
 */
export function getNames(): {
  recipientName: string;
  senderName: string;
  /** URL 是否显式带了 ?to=（决定开始页是否显示对方名字副行） */
  recipientExplicit: boolean;
  /** URL 是否显式带了 ?from= */
  senderExplicit: boolean;
} {
  let to: string | null = null;
  let from: string | null = null;
  try {
    const params = new URLSearchParams(window.location.search);
    to = params.get('to');
    from = params.get('from');
  } catch {
    // 忽略解析失败，走默认值
  }
  return {
    recipientName: to?.trim() ? to.trim() : config.recipientName,
    senderName: from?.trim() ? from.trim() : config.senderName,
    recipientExplicit: Boolean(to?.trim()),
    senderExplicit: Boolean(from?.trim()),
  };
}
