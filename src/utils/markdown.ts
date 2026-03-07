import MarkdownIt from 'markdown-it';
import hljs from 'highlight.js';
import 'highlight.js/styles/nord.css'; 

const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
  highlight: function (str, lang) {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return hljs.highlight(str, { language: lang }).value;
      } catch (__) {}
    }
    return '';
  }
});

export const renderMarkdown = (rawText: string) => {
  if (!rawText) return '';

  let processedText = rawText.replace(
    /\[say name="(.*?)" emotion="(.*?)"\]([\s\S]*?)\[\/say\]/g,
    (match, name, emotion, content) => {
      const avatarUrl = `https://api.dicebear.com/7.x/adventurer/svg?seed=${name}&backgroundColor=transparent`;
      // ⚠️ 深度修正：绝对顶格写，严禁前面有任何空格缩进！
      // 并且预先用 md 引擎把内部文本渲染好，再塞进 HTML 里
      const renderedContent = md.render(content.trim());
      
      return `
<div class="custom-chat-bubble">
<img src="${avatarUrl}" alt="${name}" class="chat-avatar" />
<div class="chat-content">
<span class="chat-name">${name}</span>
<div class="chat-text">${renderedContent}</div>
</div>
</div>
`;
    }
  );

  return md.render(processedText);
};