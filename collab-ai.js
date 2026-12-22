(() => {
  'use strict';
  const rules = [
    { key: '轮廓', words: ['轮廓', '辨识', '造型', '姿势', '动作', '外形', '职业', '服装'], title: '让关键特点更容易被看见', question: '如果只看剪影或一个动作，别人能认出你想表达的特点吗？', experiment: '保留原稿，画两个只改变轮廓或姿态的小版本。给每个版本写一个优点，再选更贴近想法的一版。', next: '你想让别人第一眼看到职业的线索，还是角色独特的性格？' },
    { key: '配色', words: ['配色', '颜色', '色彩', '氛围', '光线', '明暗'], title: '用颜色表达你选择的感受', question: '你希望这组颜色让人感到轻盈、温暖，还是神秘？先选一个主要感受。', experiment: '不改变造型，尝试两组主色：一组以主色为主、另一组只改变点缀色。比较哪一种更能表达你的关键词。', next: '哪一种颜色最应该保留？它和人物或故事有什么关系？' },
    { key: '故事', words: ['故事', '剧情', '冲突', '情节', '悬念', '秘密', '选择', '动机', '人物'], title: '让角色的选择推动故事', question: '这个角色最想得到什么？他愿意为此做出什么选择？', experiment: '写两个不同的角色选择：一个安全但得不到想要的，一个冒险但可能接近目标。写出各自带来的新问题。', next: '你希望读者在这一幕结束时担心角色，还是更加好奇？' },
    { key: '场景', words: ['场景', '构图', '空间', '建筑', '路线', '镜头', '分镜', '视角', '画面'], title: '让画面引导观众的视线', question: '你希望观众先看人物、关键道具，还是发生故事的地方？', experiment: '保持内容不变，画两个小草图：一个突出整体空间，一个靠近关键细节。比较它们讲故事的顺序。', next: '哪个细节值得出现在第一个画面？它能让观众提出什么问题？' },
    { key: '细节', words: ['道具', '细节', '特点', '物品', '习惯', '工具'], title: '让一个细节承担表达任务', question: '哪一个细节最能说明角色的身份、习惯或愿望？', experiment: '从现有想法中选出两个细节，分别画出只有其中一个的版本。保留更能说明角色故事的细节，不必把所有想法都放进去。', next: '这个细节是角色自己选择的，还是别人给予的？背后有什么小故事？' },
    { key: '结构', words: ['结构', '逻辑', '怎么改', '改不', '不懂'], title: '先把大问题变成一个小实验', question: '你目前已经确定、最不想放弃的一个想法是什么？', experiment: '先写下“我一定要保留……”和“我还拿不准……”。只针对拿不准的一处做两种小尝试，不需要整张重来。', next: '完成两种尝试后，哪一种更接近你最初想表达的感觉？为什么？' },
    { key: '起步', words: ['没想法', '开始', '没思路', '卡住', '迷茫', '不会', '不知道'], title: '先找到你最想表达的一点', question: '在这个主题里，哪个画面、角色或生活细节最先引起了你的兴趣？', experiment: '写下三个最直观的联想，不用判断好坏。圈出最有感觉的一个，为它补充一个颜色、一个动作或一个小故事。', next: '如果只能保留刚才的一个联想，你最想留下哪一个？' }
  ];
  function detect(text, useFallback = true) {
    let best = null;
    let score = 0;
    rules.forEach(rule => {
      const matches = rule.words.filter(word => text.includes(word)).length;
      if (matches > score) { best = rule; score = matches; }
    });
    return best || (useFallback ? rules.find(rule => rule.key === '结构') : null);
  }
  function create(project, role, text, context = {}) {
    const input = String(text || '').trim();
    const topic = detect(input, false) || detect(context.challenge || '') || detect('');
    const description = context.description ? `你在创作说明里提到“${context.description.slice(0, 52)}${context.description.length > 52 ? '…' : ''}”。` : '';
    return {
      topic: topic.key,
      title: topic.title,
      intro: `${description}这次你负责《${project.title}》的${role.name}。先不急着找标准答案，我们只挑一个小地方做比较。`,
      question: topic.question,
      experiment: topic.experiment,
      next: topic.next,
      footer: '这是根据你输入的文字匹配的离线预设引导，不是对图片的真实分析。你可以采纳、修改或拒绝这条思路。',
      suggestions: [
        `做一次「${topic.key}」的小对比，保留更喜欢的一版`,
        project.suggestions[(input.length + role.name.length) % project.suggestions.length],
        '写下我最想保留的特点，以及不采纳其他建议的理由'
      ]
    };
  }
  function welcome(project, role, hasSubmission) {
    return `你好，我是 CurioLab 的预设创意导师。我们可以围绕《${project.title}》的${role.name}一起拆解问题。${hasSubmission ? '我会参考你写下的创作说明，但不会识别或评价图片内容。' : '你还没有提交草稿，可以先聊聊想尝试的方向。'}我不会替你写故事、画作品或做最终决定。`;
  }
  window.CurioCollabAI = { create, welcome, topics: rules.map(rule => rule.key) };
})();
